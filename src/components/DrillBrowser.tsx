"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import PitchDiagram from "./PitchDiagram";
import { DRILLS } from "@/data/drills";
import { AGE_GROUPS, CATEGORY_LABEL, CONTACT_LABEL, THEMES, type Category, type ContactLevel, type Theme } from "@/lib/types";

export default function DrillBrowser() {
  const [q, setQ] = useState("");
  const [age, setAge] = useState<number | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [contact, setContact] = useState<ContactLevel | null>(null);

  const cats = useMemo(() => Array.from(new Set(DRILLS.map((d) => d.cat))), []);

  const list = DRILLS.filter((d) => {
    if (q && !`${d.name} ${d.summary} ${d.themes.join(" ")}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (age !== null && (age < d.ages[0] || age > d.ages[1])) return false;
    if (cat && d.cat !== cat) return false;
    if (theme && !d.themes.includes(theme)) return false;
    if (contact !== null && d.contact > contact) return false;
    return true;
  });

  return (
    <div className="container" style={{ paddingBottom: 60 }}>
      <div className="filters card">
        <input type="text" placeholder="Search drills — e.g. drive, yorker, catching" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search drills" />
        <div className="chips">
          <span className="small muted" style={{ alignSelf: "center", width: 70 }}>Age</span>
          {AGE_GROUPS.map((g, i) => (
            <button key={g} className={`chip ${age === i ? "on" : ""}`} onClick={() => setAge(age === i ? null : i)}>{g}</button>
          ))}
        </div>
        <div className="chips">
          <span className="small muted" style={{ alignSelf: "center", width: 70 }}>Type</span>
          {cats.map((c) => (
            <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(cat === c ? null : c)}>{CATEGORY_LABEL[c]}</button>
          ))}
        </div>
        <div className="chips">
          <span className="small muted" style={{ alignSelf: "center", width: 70 }}>Focus</span>
          {THEMES.map((t) => (
            <button key={t.id} className={`chip gold ${theme === t.id ? "on" : ""}`} onClick={() => setTheme(theme === t.id ? null : t.id)}>{t.label}</button>
          ))}
        </div>
        <div className="chips">
          <span className="small muted" style={{ alignSelf: "center", width: 70 }}>Ball</span>
          {([0, 1, 2, 3] as ContactLevel[]).map((c) => (
            <button key={c} className={`chip ${contact === c ? "on" : ""}`} onClick={() => setContact(contact === c ? null : c)}>up to: {CONTACT_LABEL[c]}</button>
          ))}
        </div>
      </div>
      <p className="muted small">{list.length} drills · hover a diagram to play it</p>
      <div className="drill-grid">
        {list.map((d) => (
          <Link key={d.id} href={`/drills/${d.id}/`} className="drill-card">
            <PitchDiagram diagram={d.diagram} controls={false} hoverPlay title={d.name} />
            <div className="body">
              <h3>{d.name}</h3>
              <div className="meta" style={{ marginTop: 4 }}>
                <span className="pill">{CATEGORY_LABEL[d.cat]}</span>
                <span className="pill gold">{AGE_GROUPS[d.ages[0]]}–{AGE_GROUPS[d.ages[1]]}</span>
                <span className="pill">{d.mins} min</span>
              </div>
              <p>{d.summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
