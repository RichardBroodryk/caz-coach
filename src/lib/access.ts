/**
 * Access = a 7-day trial, then a paid plan.
 * Polar holds the truth (customer email, trial start date, subscriptions); a signed cookie remembers it on the device.
 * The lock is on only when ACCESS_SECRET, POLAR_ACCESS_TOKEN, POLAR_CHECKOUT_LINK and POLAR_PRODUCT_IDS are all set.
 */
export const TRIAL_DAYS = 7;
export const DAY = 86_400_000;
export const COOKIE = "caz_access";
/** readable copy ("trial:<ms>" or "pro:<ms>") for the countdown bar; never trusted by the server */
export const HINT = "caz_plan";

export type Access = { email: string; plan: "trial" | "pro"; until: number };

export const accessOn = () => Boolean(process.env.ACCESS_SECRET && process.env.POLAR_ACCESS_TOKEN && process.env.POLAR_CHECKOUT_LINK && process.env.POLAR_PRODUCT_IDS);
export const isValid = (a: Access | null): a is Access => Boolean(a && a.until > Date.now());

const enc = new TextEncoder();
const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const key = () => crypto.subtle.importKey("raw", enc.encode(process.env.ACCESS_SECRET!), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function sign(a: Access) {
  const body = toB64(enc.encode(JSON.stringify(a)));
  return `${body}.${toB64(new Uint8Array(await crypto.subtle.sign("HMAC", await key(), enc.encode(body))))}`;
}

export async function read(cookie?: string): Promise<Access | null> {
  if (!cookie || !process.env.ACCESS_SECRET) return null;
  try {
    const [body, sig] = cookie.split(".");
    if (!(await crypto.subtle.verify("HMAC", await key(), fromB64(sig), enc.encode(body)))) return null;
    return JSON.parse(new TextDecoder().decode(fromB64(body))) as Access;
  } catch {
    return null;
  }
}

/** only ever send people back to a page on this site */
export function safeNext(next?: string | null) {
  if (!next || !next.startsWith("/")) return "/build/";
  try {
    const u = new URL(next, "https://x.invalid");
    return u.host === "x.invalid" && !u.pathname.startsWith("/api/") ? u.pathname + u.search : "/build/";
  } catch {
    return "/build/";
  }
}
