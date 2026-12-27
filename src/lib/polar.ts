import type { NextResponse } from "next/server";
import { COOKIE, DAY, HINT, TRIAL_DAYS, sign, type Access } from "./access";

const API = process.env.POLAR_API_URL ?? "https://api.polar.sh/v1";
/** how long a paid check is trusted before we ask Polar again */
const PRO_RECHECK = 3 * DAY;
/** the Polar account is shared with our other apps, so the key names this one */
const TRIAL_KEY = "caz_coach_trial_started_at";
/** Polar product ids that unlock CAZ-Coach, separated by commas */
const products = () => (process.env.POLAR_PRODUCT_IDS ?? "").split(",").map((p) => p.trim()).filter(Boolean);

type Customer = { id: string; metadata?: Record<string, string | number | boolean> };

async function polar<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.POLAR_ACCESS_TOKEN}`, "Content-Type": "application/json", "Polar-Version": "2026-10" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Polar ${init?.method ?? "GET"} ${path.split("?")[0]}: ${res.status}`);
  return res.json() as Promise<T>;
}

const find = async (email: string) => (await polar<{ items: Customer[] }>(`/customers/?email=${encodeURIComponent(email)}&limit=1`)).items[0];

const markTrial = (c: Customer, at: number) =>
  polar(`/customers/${c.id}`, { method: "PATCH", body: JSON.stringify({ metadata: { ...c.metadata, [TRIAL_KEY]: at } }) });

/** Looks the coach up in Polar. With startTrial, a coach we haven't seen before gets their one trial. */
export async function lookup(email: string, startTrial: boolean): Promise<Access> {
  const now = Date.now();
  let customer = await find(email);
  if (customer) {
    const state = await polar<{ active_subscriptions: { product_id: string }[] }>(`/customers/${customer.id}/state`);
    if (state.active_subscriptions.some((s) => products().includes(s.product_id))) {
      // Paying uses up the trial, so cancelling doesn't earn a second free week.
      if (!customer.metadata?.[TRIAL_KEY]) await markTrial(customer, now);
      return { email, plan: "pro", until: now + PRO_RECHECK };
    }
  }
  let started = Number(customer?.metadata?.[TRIAL_KEY] ?? 0);
  if (!started && startTrial) {
    started = now;
    if (customer) {
      await markTrial(customer, now);
    } else {
      customer = await polar<Customer>("/customers/", { method: "POST", body: JSON.stringify({ email, metadata: { [TRIAL_KEY]: now } }) });
    }
  }
  return { email, plan: "trial", until: started ? started + TRIAL_DAYS * DAY : 0 };
}

/** The cookie outlives the trial on purpose, so an ended trial is recognised as ended. */
export async function remember(res: NextResponse, a: Access) {
  const opts = { path: "/", sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", maxAge: 365 * 86_400 };
  res.cookies.set(COOKIE, await sign(a), { ...opts, httpOnly: true });
  res.cookies.set(HINT, `${a.plan}:${a.until}`, opts);
  return res;
}
