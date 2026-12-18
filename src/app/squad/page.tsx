import type { Metadata } from "next";
import Squad from "@/components/Squad";

export const metadata: Metadata = {
  title: "Squad & attendance",
  description: "Tick who's at training, track attendance and effort stars, and note what each player is working on. Stays on your device.",
};

export default function SquadPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Squad & attendance</h1>
          <p>Tick who&apos;s here, then build a session sized for exactly them. Effort stars and focus notes make parent chats easy.</p>
        </div>
      </div>
      <Squad />
    </>
  );
}
