import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thank you — welcome to CAZ-Coach",
  robots: { index: false, follow: false },
};

export default function ThanksPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>You&apos;re in. Thank you! 🏉</h1>
          <p>Your payment went through and a receipt is on its way to your email. Keep it — it&apos;s your proof of membership.</p>
        </div>
      </div>
      <div className="container card" style={{ margin: "28px auto 60px", maxWidth: 820 }}>
        <h2>What happens now</h2>
        <ul>
          <li>Press the button below to unlock CAZ-Coach on this device.</li>
          <li>On another phone or computer, or if this one still looks locked, go to <Link href="/start/">the start page</Link> and enter the email you paid with.</li>
          <li>To manage or cancel your subscription, use the link in your receipt email.</li>
          <li>Not happy? You have 14 days for a full refund, no questions asked.</li>
        </ul>
        <div className="btn-row" style={{ marginTop: 18 }}>
          <a className="btn btn-gold" href="/api/access/refresh/?next=/build/">Unlock and build tonight&apos;s session</a>
        </div>
        {site.email && (
          <p className="small muted" style={{ marginTop: 18 }}>
            Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        )}
      </div>
    </>
  );
}
