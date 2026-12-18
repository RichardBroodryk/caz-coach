import type { Metadata } from "next";
import SeasonPlanner from "@/components/SeasonPlanner";

export const metadata: Metadata = {
  title: "Cricket season planner",
  description: "Plan a whole cricket season in four phases — technique, skills, running and decisions, match sharpness — with every session one tap away.",
};

export default function SeasonPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Season planner</h1>
          <p>Tell us when you train. Get a phased plan for the whole block, with every session one tap from ready.</p>
        </div>
      </div>
      <SeasonPlanner />
    </>
  );
}
