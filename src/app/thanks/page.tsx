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
          <li>Everything in CAZ-Coach is open to you right now — no login needed.</li>
          <li>New Pro features are added through the season, and you get every one of them.</li>
          <li>To manage or cancel your subscription, use the link in your receipt email.</li>
          <li>Not happy? You have 14 days for a full refund, no questions asked.</li>
        </ul>
        <div className="btn-row" style={{ marginTop: 18 }}>
          <Link className="btn btn-gold" href="/build/">Build tonight&apos;s session</Link>
          <Link className="btn btn-ghost" href="/coach/">Try the AI Coach</Link>
        </div>
        {site.email && (
          <div className="notice info" style={{ marginTop: 22 }}>
            <strong>Founder? Get your name on the wall.</strong>
            <p style={{ margin: "6px 0 10px" }}>
              Tell us your first name and club (for example &ldquo;Sam – Bath RFC U10s&rdquo;) and we&apos;ll add you to the{" "}
              <Link href="/founders/">founders&apos; wall</Link>. Completely optional.
            </p>
            <a
              className="btn btn-navy btn-sm"
              href={`mailto:${site.email}?subject=${encodeURIComponent("Founders' wall")}&body=${encodeURIComponent("First name:\nClub / team:\nCountry:\n")}`}
            >
              Add me to the founders&apos; wall
            </a>
          </div>
        )}
        {site.email && (
          <p className="small muted" style={{ marginTop: 18 }}>
            Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        )}
      </div>
    </>
  );
}
