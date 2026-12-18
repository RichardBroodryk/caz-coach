import type { Metadata } from "next";
import Link from "next/link";
import Checkout from "@/components/Checkout";
import { site } from "@/lib/site";
import { ROADMAP } from "@/data/roadmap";

export const metadata: Metadata = {
  title: "Pricing — free during beta, founder offer $29",
  description: "CAZ-Coach is free during beta. Founder members lock in Pro for $29 for the first year (then $49.99 a year).",
};

export default function PricingPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Simple pricing</h1>
          <p>Free while we&apos;re in beta. Founders lock in the lowest price we will ever offer.</p>
        </div>
      </div>
      <div className="container" style={{ padding: "34px 20px 60px" }}>
        <div className="price-grid">
          <div className="price">
            <h3>Free</h3>
            <div className="amount">$0</div>
            <p className="muted">For trying it at your next training.</p>
            <ul>
              <li>Session builder for every age group</li>
              <li>Full drill library with animated diagrams</li>
              <li>Pitch Mode with voice cues</li>
              <li>Share by link or WhatsApp, print</li>
            </ul>
            <Link className="btn btn-ghost" href="/build/">
              Start free
            </Link>
          </div>
          <div className="price best">
            <span className="tag">FOUNDER OFFER</span>
            <h3>Founder</h3>
            <div className="amount">
              $29 <small>first year</small>
            </div>
            <p className="muted">Then $49.99 a year. Cancel any time.</p>
            <ul>
              <li>Everything in Pro when the beta ends</li>
              <li>Unlimited AI Coach sessions</li>
              <li>
                Your name on the <Link href="/founders/">founders&apos; wall</Link> (optional)
              </li>
              <li>A vote on what we build next</li>
            </ul>
            <Checkout href={site.checkout.founder} label="Become a founder — $29" className="btn btn-gold" />
          </div>
          <div className="price">
            <h3>Pro</h3>
            <div className="amount">
              $49.99 <small>/ year</small>
            </div>
            <p className="muted">Full access, billed yearly. Cancel any time.</p>
            <ul>
              <li>Season planner and squad tracker</li>
              <li>Unlimited saved sessions</li>
              <li>Unlimited AI Coach</li>
              <li>New drills every month</li>
            </ul>
            <Checkout href={site.checkout.pro} label="Go Pro — $49.99/yr" className="btn btn-navy" />
          </div>
        </div>
        <p className="small muted center" style={{ marginTop: 20 }}>
          Prices in US dollars; local taxes may apply at checkout. Payments are processed securely by our payment partner, who acts as merchant of record.
          {site.email && (
            <>
              {" "}
              Clubs coaching several teams: <a href={`mailto:${site.email}`}>ask about a club licence</a>.
            </>
          )}
        </p>
        <section className="roadmap">
          <h2>Coming next — founders vote</h2>
          <p className="muted">Ideas we&apos;re weighing up. None of these are included in any plan yet — founders vote on what gets built first.</p>
          <div className="roadmap-grid">
            {ROADMAP.map((r) => (
              <div key={r.id} className="roadmap-item">
                <strong>{r.title}</strong>
                <p className="small">{r.text}</p>
                {site.email && (
                  <a className="btn btn-ghost btn-sm" href={`mailto:${site.email}?subject=${encodeURIComponent(`Vote: ${r.title}`)}`}>
                    Vote for this
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
