"use client";

import Link from "next/link";
import { useMemo } from "react";
import { defaultContact, themeLabel } from "@/lib/generator";
import { useStored } from "@/lib/store";
import { AGE_GROUPS, CONTACT_LABEL, type ContactLevel, type Theme } from "@/lib/types";

interface Plan {
  age: number;
  weeks: number;
  perWeek: number;
  minutes: number;
  contact: ContactLevel;
  start: string;
  day: number; // 0 Sun .. 6 Sat
}

interface Phase {
  name: string;
  why: string;
  share: number;
  themes: Theme[];
}

function phasesFor(p: Plan): Phase[] {
  const hard = p.contact >= 2;
  const older = p.age >= 5;
  return [
    { name: "Pre-season: technique", why: "Grips, stance, catching and a repeatable bowling action before the pressure starts.", share: 0.25, themes: ["drives", "defence", "catching", older ? "pace" : "fun"] },
    { name: "Building skills", why: "More shots, line and length, and fielding that stops runs.", share: 0.25, themes: hard ? ["backfoot", "pace", "spin", "groundfielding"] : ["drives", "pace", "groundfielding", "throwing"] },
    { name: "Running & decisions", why: "Calling, rotating the strike and choosing the right shot or field.", share: 0.3, themes: ["running", "decision", "communication", older ? "keeping" : "catching"] },
    { name: "Match sharpness", why: "Game scenarios, pressure catching and fitness with the ball.", share: 0.2, themes: older ? ["decision", "catching", "throwing", "conditioning"] : ["decision", "catching", "fun", "running"] },
  ];
}

export default function SeasonPlanner() {
  const [plan, setPlan] = useStored<Plan>("season", {
    age: 4,
    weeks: 12,
    perWeek: 2,
    minutes: 60,
    contact: 2,
    start: new Date().toISOString().slice(0, 10),
    day: 2,
  });

  const rows = useMemo(() => {
    const phases = phasesFor(plan);
    const total = plan.weeks * plan.perWeek;
    const out: { phase: Phase; week: number; n: number; date: Date; themes: Theme[] }[] = [];
    let idx = 0;
    const start = new Date(plan.start + "T12:00:00");
    // first training day on/after start
    const first = new Date(start);
    while (first.getDay() !== plan.day) first.setDate(first.getDate() + 1);
    phases.forEach((ph, pi) => {
      const count = pi === phases.length - 1 ? total - idx : Math.max(1, Math.round(total * ph.share));
      for (let k = 0; k < count && idx < total; k++, idx++) {
        const week = Math.floor(idx / plan.perWeek);
        const inWeek = idx % plan.perWeek;
        const date = new Date(first);
        date.setDate(first.getDate() + week * 7 + inWeek * Math.floor(7 / plan.perWeek));
        const a = ph.themes[k % ph.themes.length];
        const b = ph.themes[(k + 1) % ph.themes.length];
        out.push({ phase: ph, week: week + 1, n: idx + 1, date, themes: [a, b] });
      }
    });
    return out;
  }, [plan]);

  const set = <K extends keyof Plan>(k: K, v: Plan[K]) => setPlan((p) => ({ ...p, [k]: v }));
  let lastPhase = "";

  return (
    <div className="container builder-grid">
      <aside className="card sticky no-print">
        <div className="field">
          <span className="label">Age group</span>
          <div className="chips">
            {AGE_GROUPS.map((g, i) => (
              <button key={g} className={`chip ${plan.age === i ? "on" : ""}`} onClick={() => setPlan((p) => ({ ...p, age: i, contact: defaultContact(i) }))}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="field">
            <label htmlFor="start">First week</label>
            <input id="start" type="date" value={plan.start} onChange={(e) => set("start", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="day">Training day</label>
            <select id="day" value={plan.day} onChange={(e) => set("day", +e.target.value)}>
              {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <span className="label">Weeks</span>
          <div className="chips">
            {[6, 8, 10, 12, 16].map((w) => (
              <button key={w} className={`chip ${plan.weeks === w ? "on" : ""}`} onClick={() => set("weeks", w)}>{w}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="label">Sessions per week</span>
          <div className="chips">
            {[1, 2, 3].map((w) => (
              <button key={w} className={`chip ${plan.perWeek === w ? "on" : ""}`} onClick={() => set("perWeek", w)}>{w}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="label">Session length</span>
          <div className="chips">
            {[45, 60, 75, 90].map((w) => (
              <button key={w} className={`chip ${plan.minutes === w ? "on" : ""}`} onClick={() => set("minutes", w)}>{w} min</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="contact">Ball & protection level</label>
          <select id="contact" value={plan.contact} onChange={(e) => set("contact", +e.target.value as ContactLevel)}>
            {([0, 1, 2, 3] as ContactLevel[]).map((c) => (
              <option key={c} value={c}>{CONTACT_LABEL[c]}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-ghost" style={{ width: "100%" }} onClick={() => window.print()}>Print the season plan</button>
      </aside>
      <section>
        <div className="notice info no-print" style={{ marginBottom: 14 }}>
          {rows.length} sessions planned in four phases. Each one opens as a full, ready-to-run session — and the plan is saved on this device.
        </div>
        {rows.map((r) => {
          const head = r.phase.name !== lastPhase;
          lastPhase = r.phase.name;
          const href = `/build/?age=${AGE_GROUPS[plan.age]}&mins=${plan.minutes}&themes=${r.themes.join(",")}&contact=${plan.contact}&go=1`;
          return (
            <div key={r.n}>
              {head && (
                <div className="season-phase">
                  <h3>{r.phase.name}</h3>
                  <span className="muted small">{r.phase.why}</span>
                </div>
              )}
              <div className="season-week" style={{ marginBottom: 8 }}>
                <div>
                  <strong>Week {r.week}</strong>
                  <div className="small muted">{r.date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</div>
                </div>
                <div className="chips">
                  {r.themes.map((t) => (
                    <span key={t} className="pill gold">{themeLabel(t)}</span>
                  ))}
                </div>
                <Link className="btn btn-navy btn-sm no-print" href={href}>Build session {r.n}</Link>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
