"use client";

import { useState } from "react";
import SessionView from "./SessionView";
import { buildSession, defaultContact, newSeed, themeLabel } from "@/lib/generator";
import { AGE_GROUPS, CONTACT_LABEL, type ContactLevel, type Kit, type Session, type Theme } from "@/lib/types";

const EXAMPLES = [
  "My U11s back away from the ball and won't get behind the line.",
  "Our batters keep getting run out — nobody calls.",
  "The kids get bored standing in the field and stop listening.",
  "Our bowlers spray it wide and bowl too many wides.",
  "We drop too many catches in matches.",
  "Our batters only hit to leg and can't play off the back foot.",
];

const KEYWORDS: [RegExp, Theme[]][] = [
  [/drive|front foot|front-foot|cover|straight bat/i, ["drives", "defence"]],
  [/defen|block|bowled|leave|edge|nick/i, ["defence", "decision"]],
  [/back foot|back-foot|short ball|bouncer|pull|cut|leg side|only hit to leg/i, ["backfoot", "decision"]],
  [/run out|run-out|calling|call|single|running between|rotate/i, ["running", "communication"]],
  [/bored|fun|listen|attention|focus|messing|behav|standing/i, ["fun", "decision"]],
  [/wide|no.?ball|line and length|spray|accura|bowl|run.?up|action/i, ["pace"]],
  [/spin|flight|turn|leg.?spin|off.?spin/i, ["spin"]],
  [/drop|catch|chance|slip/i, ["catching"]],
  [/misfield|fumbl|ground field|stop the ball|back away|behind the (line|ball)|barrier/i, ["groundfielding"]],
  [/throw|direct hit|keeper's end|relay/i, ["throwing"]],
  [/keep|stumping|gloves/i, ["keeping"]],
  [/fit|tired|stamina|conditioning|blowing/i, ["conditioning"]],
  [/talk|communicat|quiet/i, ["communication"]],
];

function offlineThemes(text: string): Theme[] {
  const found: Theme[] = [];
  for (const [re, th] of KEYWORDS) if (re.test(text)) th.forEach((t) => !found.includes(t) && found.push(t));
  return (found.length ? found : ["drives", "catching", "fun"]).slice(0, 3) as Theme[];
}

interface AiResult {
  session: Session;
  diagnosis: string;
  causes: string[];
  tips: string[];
  parentMessage: string;
}

export default function AiCoach() {
  const [problem, setProblem] = useState("");
  const [age, setAge] = useState(4);
  const [squad, setSquad] = useState(12);
  const [minutes, setMinutes] = useState(60);
  const [contact, setContact] = useState<ContactLevel>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult | null>(null);
  const [offline, setOffline] = useState<Theme[] | null>(null);
  const kit: Kit[] = ["cones", "stumps", "bats", "soft balls", "hard balls", "helmets & pads", "nets", "bibs"];

  const ask = async () => {
    setError(null);
    setLoading(true);
    setResult(null);
    setOffline(null);
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem, age, squad, minutes, contact, kit }),
      });
      const j = await res.json();
      if (res.ok) {
        setResult(j as AiResult);
      } else if (j.offline || res.status === 404 || res.status === 503) {
        runOffline();
      } else {
        setError(j.error ?? "Something went wrong.");
      }
    } catch {
      runOffline();
    } finally {
      setLoading(false);
    }
  };

  const runOffline = () => {
    const themes = offlineThemes(problem);
    setOffline(themes);
    setResult({
      session: buildSession({ age, squad, minutes, themes, contact, kit, coaches: 2, seed: newSeed() }),
      diagnosis: "",
      causes: [],
      tips: [],
      parentMessage: "",
    });
  };

  return (
    <div className="container builder-grid">
      <aside className="card sticky">
        <div className="field">
          <label htmlFor="problem">What&apos;s going wrong?</label>
          <textarea id="problem" maxLength={600} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="e.g. My U12s keep knocking the ball on when they're under pressure." />
          <div className="chips" style={{ marginTop: 8 }}>
            {EXAMPLES.map((e) => (
              <button key={e} className="chip" style={{ fontSize: "0.8rem" }} onClick={() => setProblem(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="label">Age group</span>
          <div className="chips">
            {AGE_GROUPS.map((g, i) => (
              <button key={g} className={`chip ${age === i ? "on" : ""}`} onClick={() => { setAge(i); setContact(defaultContact(i)); }}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="field">
            <label htmlFor="ai-squad">Players</label>
            <input id="ai-squad" type="number" min={2} max={60} value={squad} onChange={(e) => setSquad(Math.max(2, Math.min(60, +e.target.value || 2)))} />
          </div>
          <div className="field">
            <label htmlFor="ai-mins">Minutes</label>
            <select id="ai-mins" value={minutes} onChange={(e) => setMinutes(+e.target.value)}>
              {[45, 60, 75, 90].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="ai-contact">Ball & protection level</label>
          <select id="ai-contact" value={contact} onChange={(e) => setContact(+e.target.value as ContactLevel)}>
            {([0, 1, 2, 3] as ContactLevel[]).map((c) => <option key={c} value={c}>{CONTACT_LABEL[c]}</option>)}
          </select>
        </div>
        <button className="btn btn-gold" style={{ width: "100%" }} disabled={loading || problem.trim().length < 8} onClick={ask}>
          {loading ? <><span className="spinner dark" /> Thinking like a coach…</> : "Fix it with a session"}
        </button>
        {error && <p className="notice" style={{ marginTop: 10 }}>{error}</p>}
        <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
          The AI Coach only uses drills from our library, so every plan comes with animated diagrams and safety notes. Your question is sent to our AI provider to build the plan; don&apos;t include players&apos; names or health details.
        </p>
      </aside>
      <section>
        {!result && !loading && (
          <div className="empty">
            <div style={{ fontSize: "3rem" }}>🧠</div>
            <h2 style={{ color: "var(--navy-900)" }}>Tell it the problem, get the fix</h2>
            <p>Describe what you saw at the weekend in plain words. The AI Coach explains what&apos;s probably causing it and builds a session to fix it.</p>
          </div>
        )}
        {loading && <div className="empty"><span className="spinner dark" /><p style={{ marginTop: 12 }}>Building your session…</p></div>}
        {result && (
          <>
            {offline ? (
              <div className="notice info" style={{ marginBottom: 16 }}>
                Quick plan: we matched your problem to <strong>{offline.map(themeLabel).join(", ")}</strong> and built a session around it. (The full AI diagnosis switches on when the AI Coach is live.)
              </div>
            ) : (
              <div className="diagnosis">
                <h3>What&apos;s probably going on</h3>
                <p>{result.diagnosis}</p>
                {result.causes.length > 0 && (
                  <>
                    <strong>Likely causes</strong>
                    <ul>{result.causes.map((c) => <li key={c}>{c}</li>)}</ul>
                  </>
                )}
                {result.tips.length > 0 && (
                  <>
                    <strong style={{ display: "block", marginTop: 10 }}>Coaching tips</strong>
                    <ul>{result.tips.map((c) => <li key={c}>{c}</li>)}</ul>
                  </>
                )}
                {result.parentMessage && (
                  <div style={{ marginTop: 12, background: "rgba(255,255,255,.08)", padding: 12, borderRadius: 10 }}>
                    <strong>Message for parents:</strong> {result.parentMessage}{" "}
                    <button className="btn btn-gold btn-sm" style={{ marginLeft: 6 }} onClick={() => navigator.clipboard?.writeText(result.parentMessage)}>Copy</button>
                  </div>
                )}
              </div>
            )}
            <SessionView session={result.session} onChange={(s) => setResult({ ...result, session: s })} />
          </>
        )}
      </section>
    </div>
  );
}
