import type { Metadata } from "next";
import { Suspense } from "react";
import Builder from "@/components/Builder";

export const metadata: Metadata = {
  title: "Build a cricket training session",
  description: "Pick the age group, numbers and focus. Get a timed cricket session with animated drills, group sizes, coaching cues and safety notes in seconds.",
};

export default function BuildPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Build a session</h1>
          <p>Thirty seconds from &ldquo;what are we doing tonight?&rdquo; to a full, timed plan — sized to the players who actually turned up.</p>
        </div>
      </div>
      <Suspense fallback={<div className="container" style={{ padding: 40 }}>Loading…</div>}>
        <Builder />
      </Suspense>
    </>
  );
}
