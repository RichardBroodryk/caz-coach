import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy, terms & refunds", description: "How CAZ-Coach handles your data, the terms of use and our refund policy." };

export default function LegalPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Privacy, terms & refunds</h1>
          <p>Plain English. Last updated December 2026. CAZ-Coach is a product of The Rugby Anthem Zone.</p>
        </div>
      </div>
      <div className="container card" style={{ margin: "28px auto 60px", maxWidth: 820 }}>
        <h2>Privacy</h2>
        <p>Your sessions, season plan and squad list are stored in your browser on your own device. We don&apos;t upload them, and you don&apos;t need an account.</p>
        <p>
          If you use the AI Coach, the problem you type, your age group, numbers and session length are sent to our AI provider (Anthropic) to build the plan. Please
          don&apos;t include players&apos; names or health details.
        </p>
        <p>If you use &ldquo;Use my forecast&rdquo;, your approximate location is sent to Open-Meteo to fetch the weather. We don&apos;t store it.</p>
        <p>Payments are handled by our payment partner, who acts as merchant of record, under their own privacy policy. We receive your email address and subscription status.</p>
        <h2>Terms of use</h2>
        <p>
          CAZ-Coach gives coaching guidance. You are responsible for the safety of your players: follow your board&apos;s age-group regulations, fast-bowling limits, helmet rules and
          concussion protocols, check the playing surface, and match players by size and experience. Stop any activity that isn&apos;t safe.
        </p>
        <p>Drills, diagrams and text are © CAZ-Coach. You may print and share sessions for your own team and club.</p>
        <h2>Refunds</h2>
        <p>If CAZ-Coach isn&apos;t for you, contact us within 14 days of paying for a full refund. Refunds go back to your original payment method.</p>
        {site.email && (
          <>
            <h2>Contact</h2>
            <p>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </>
        )}
      </div>
    </>
  );
}
