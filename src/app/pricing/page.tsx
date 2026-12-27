import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { ROADMAP } from "@/data/roadmap";

export const metadata: Metadata = {
  title: `Pricing: free for 7 days, then ${site.price} for the first year`,
  description: `Try everything in CAZ-Coach free for 7 days with no card. After that it is ${site.price} for the first year, then ${site.renewalPrice} a year.`,
};

export default function PricingPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Simple pricing</h1>
          <p>Free for 7 days, then {site.price} for your first year. One plan, everything included.</p>
        </div>
      </div>
      <div className="container" style={{ padding: "34px 20px 60px" }}>
        <div className="price-grid two">
          <div className="price">
            <h3>Free week</h3>
            <div className="amount">$0</div>
            <p className="muted">Everything, for 7 days. No card needed.</p>
            <ul>
              <li>Use every part of the app at your next training</li>
              <li>Start with just your email</li>
              <li>After 7 days the app locks until you choose full access</li>
              <li>What you saved stays on your device</li>
            </ul>
            <Link className="btn btn-navy" href="/start/">Start your free week</Link>
          </div>
          <div className="price best">
            <span className="tag">FULL ACCESS</span>
            <h3>CAZ-Coach</h3>
            <div className="amount">
              {site.price} <small>first year</small>
            </div>
            <p className="muted">Then {site.renewalPrice} a year. Cancel any time.</p>
            <ul>
              <li>Session builder for every age group</li>
              <li>Full drill library with animated diagrams</li>
              <li>Pitch Mode with voice cues</li>
              <li>Season planner and squad tracker</li>
              <li>AI Coach</li>
              <li>Share by link or WhatsApp, print</li>
            </ul>
            <a className="btn btn-gold" href="/api/checkout/">Get full access</a>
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
          <h2>Coming next: you vote</h2>
          <p className="muted">Ideas we&apos;re weighing up. None of these are included yet. Your votes decide what gets built first.</p>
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
