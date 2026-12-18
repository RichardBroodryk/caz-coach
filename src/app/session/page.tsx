import type { Metadata } from "next";
import { Suspense } from "react";
import SessionLoader from "@/components/SessionLoader";

export const metadata: Metadata = {
  title: "Training session",
  description: "A cricket training session shared from CAZ-Coach — open it in Pitch Mode on your phone.",
  robots: { index: false },
};

export default function SessionPage() {
  return (
    <>
      <div className="page-head no-print">
        <div className="container">
          <h1>My sessions</h1>
          <p>Saved and shared sessions. Open one and press Pitch Mode at the field.</p>
        </div>
      </div>
      <div className="container" style={{ padding: "28px 20px 60px" }}>
        <Suspense fallback={null}>
          <SessionLoader />
        </Suspense>
      </div>
    </>
  );
}
