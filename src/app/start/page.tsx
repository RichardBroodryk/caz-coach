import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import StartForm from "@/components/StartForm";
import { COOKIE, TRIAL_DAYS, isValid, read, safeNext } from "@/lib/access";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start your free week",
  description: `Use everything in CAZ-Coach free for ${TRIAL_DAYS} days, then ${site.price} for the first year and ${site.renewalPrice} a year after that. No card needed to start.`,
};

export default async function StartPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const raw = (await searchParams).next;
  const next = safeNext(Array.isArray(raw) ? raw[0] : raw);
  const access = await read((await cookies()).get(COOKIE)?.value);
  const ended = access !== null && !isValid(access);

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>{ended ? "Your free week has ended" : "Start your free week"}</h1>
          <p>
            {ended
              ? `Get full access for ${site.price} for your first year, then ${site.renewalPrice} a year. The sessions, season plan and squad you saved are still on this device.`
              : `Everything in CAZ-Coach, free for ${TRIAL_DAYS} days. No card needed. After that it's ${site.price} for your first year, then ${site.renewalPrice} a year.`}
          </p>
        </div>
      </div>
      <div className="container card" style={{ margin: "28px auto 60px", maxWidth: 560 }}>
        {ended && (
          <>
            <a className="btn btn-gold" href="/api/checkout/">Get full access: {site.price} first year</a>
            <hr style={{ margin: "24px 0", border: 0, borderTop: "1px solid var(--line)" }} />
            <h2>Already paid?</h2>
            <p className="muted">Enter the email you paid with.</p>
          </>
        )}
        <StartForm next={next} button={ended ? "Unlock" : "Start my free week"} />
        <p className="small muted" style={{ marginTop: 16 }}>
          {!ended && "Already paid? Enter the email you paid with and you're straight in. "}
          We use your email to run your trial and access. See <Link href="/legal/">privacy and terms</Link>.
        </p>
      </div>
    </>
  );
}
