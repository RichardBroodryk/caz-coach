"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import SessionView from "./SessionView";
import { decodeSession, encodeSession, totalMinutes } from "@/lib/generator";
import { useStored, type SavedSession } from "@/lib/store";
import { AGE_GROUPS, type Session } from "@/lib/types";

export default function SessionLoader() {
  const params = useSearchParams();
  const code = params.get("s");
  const [session, setSession] = useState<Session | null>(null);
  const [bad, setBad] = useState(false);
  const [saved, setSaved, ready] = useStored<SavedSession[]>("sessions", []);

  useEffect(() => {
    if (!code) return;
    const s = decodeSession(code);
    if (s) setSession(s);
    else setBad(true);
  }, [code]);

  if (code) {
    if (bad) return <div className="empty">This session link looks broken. Ask the coach who sent it to share it again.</div>;
    if (!session) return <div className="empty"><span className="spinner dark" /></div>;
    return <SessionView session={session} onChange={setSession} />;
  }

  if (!ready) return null;
  if (!saved.length)
    return (
      <div className="empty">
        <h2 style={{ color: "var(--navy-900)" }}>No saved sessions yet</h2>
        <p>Build a session and press Save — it&apos;s stored on this device.</p>
        <Link className="btn btn-gold" href="/build/">Build a session</Link>
      </div>
    );

  return (
    <div className="timeline">
      {saved.map((s) => (
        <div key={s.id} className="season-week">
          <div className="small muted">{new Date(s.savedAt).toLocaleDateString()}</div>
          <div>
            <strong>{s.session.title}</strong>
            <div className="small muted">
              {AGE_GROUPS[s.session.input.age]} · {s.session.input.squad} players · {totalMinutes(s.session)} min · {s.session.blocks.filter((b) => b.kind === "drill").length} drills
            </div>
          </div>
          <div className="btn-row">
            <Link className="btn btn-navy btn-sm" href={`/session/?s=${encodeSession(s.session)}`}>Open</Link>
            <button className="btn btn-ghost btn-sm" onClick={() => setSaved((p) => p.filter((x) => x.id !== s.id))}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
