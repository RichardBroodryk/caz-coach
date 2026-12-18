import type { Metadata } from "next";
import AiCoach from "@/components/AiCoach";

export const metadata: Metadata = {
  title: "AI cricket coach — describe the problem, get the session",
  description: "Tell the AI Coach what went wrong at the weekend. It explains the likely causes and builds a session to fix it, using drills with animated diagrams.",
};

export default function CoachPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>AI Coach</h1>
          <p>&ldquo;We keep dropping the ball under pressure.&rdquo; Tell it what happened — it diagnoses the cause and builds the session to fix it.</p>
        </div>
      </div>
      <AiCoach />
    </>
  );
}
