"use client";

import { useState } from "react";
import { todayKey, uid, useStored, type Attendance, type Player } from "@/lib/store";

const POSITIONS = ["", "Opening bat", "Top-order bat", "Middle-order bat", "Wicketkeeper", "All-rounder", "Pace bowler", "Spin bowler", "Utility"];

export default function Squad() {
  const [players, setPlayers, ready] = useStored<Player[]>("squad", []);
  const [att, setAtt] = useStored<Attendance>("attendance", {});
  const [date, setDate] = useState(todayKey());
  const [name, setName] = useState("");

  const present = att[date] ?? [];
  const sessions = Object.keys(att).filter((k) => att[k].length > 0);

  const add = () => {
    const n = name.trim();
    if (!n) return;
    const names = n.split(/[,\n]+/).map((x) => x.trim()).filter(Boolean);
    setPlayers((p) => [...p, ...names.map((x) => ({ id: uid(), name: x, stars: 0 }))]);
    setName("");
  };

  const toggle = (id: string) =>
    setAtt((a) => {
      const cur = a[date] ?? [];
      return { ...a, [date]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });

  const pct = (id: string) => {
    if (!sessions.length) return "–";
    const n = sessions.filter((k) => att[k].includes(id)).length;
    return `${Math.round((n / sessions.length) * 100)}%`;
  };

  const update = (id: string, patch: Partial<Player>) => setPlayers((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const exportCsv = () => {
    const dates = [...sessions].sort();
    const head = ["Name", "Position", "Focus", "Effort stars", "Attendance %", ...dates];
    const rows = players.map((p) => [p.name, p.position ?? "", p.focus ?? "", String(p.stars ?? 0), pct(p.id), ...dates.map((d) => (att[d].includes(p.id) ? "1" : "0"))]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `squad-${todayKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!ready) return null;

  return (
    <div className="container" style={{ padding: "28px 20px 60px" }}>
      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="card">
          <label htmlFor="names" style={{ fontWeight: 700 }}>Add players</label>
          <p className="small muted" style={{ margin: "4px 0 8px" }}>One name, or paste a list separated by commas or new lines.</p>
          <textarea id="names" value={name} onChange={(e) => setName(e.target.value)} placeholder={"Sipho\nLiam, Ethan, Ruan"} style={{ minHeight: 80 }} />
          <button className="btn btn-navy" style={{ marginTop: 10 }} onClick={add}>Add to squad</button>
        </div>
        <div className="card">
          <label htmlFor="date" style={{ fontWeight: 700 }}>Session date</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value || todayKey())} style={{ marginTop: 8 }} />
          <p style={{ margin: "12px 0 0", fontSize: "1.1rem" }}>
            <strong>{present.length}</strong> of {players.length} here · {sessions.length} session{sessions.length === 1 ? "" : "s"} recorded
          </p>
          <div className="btn-row" style={{ marginTop: 12 }}>
            <a className="btn btn-gold btn-sm" href={`/build/?go=0`} onClick={() => {
              try { localStorage.setItem("caz-coach:prefs", JSON.stringify({ ...JSON.parse(localStorage.getItem("caz-coach:prefs") || "{}"), squad: Math.max(2, present.length) })); } catch {}
            }}>Build a session for {Math.max(2, present.length)} players</a>
            <button className="btn btn-ghost btn-sm" onClick={exportCsv} disabled={!players.length}>Export CSV</button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18, padding: 0 }}>
        <div className="squad-row head">
          <span>Here</span>
          <span>Player</span>
          <span className="hide-sm">Position</span>
          <span className="hide-sm">Effort ★</span>
          <span>Attend.</span>
          <span />
        </div>
        {players.length === 0 && <div className="empty" style={{ border: 0 }}>No players yet — add your squad above.</div>}
        {players.map((p) => (
          <div key={p.id} className="squad-row">
            <button className={`check ${present.includes(p.id) ? "on" : ""}`} onClick={() => toggle(p.id)} aria-pressed={present.includes(p.id)} aria-label={`${p.name} present`}>
              {present.includes(p.id) ? "✓" : ""}
            </button>
            <div>
              <strong>{p.name}</strong>
              <input type="text" value={p.focus ?? ""} onChange={(e) => update(p.id, { focus: e.target.value })} placeholder="Working on… (e.g. tackling left shoulder)" style={{ padding: "4px 8px", fontSize: "0.85rem", marginTop: 4, border: "1px solid var(--line)" }} aria-label={`${p.name} focus`} />
            </div>
            <select className="hide-sm" value={p.position ?? ""} onChange={(e) => update(p.id, { position: e.target.value })} style={{ padding: "6px 8px" }} aria-label={`${p.name} position`}>
              {POSITIONS.map((x) => <option key={x} value={x}>{x || "—"}</option>)}
            </select>
            <div className="hide-sm" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => update(p.id, { stars: (p.stars ?? 0) + 1 })} aria-label={`Give ${p.name} an effort star`}>★ {p.stars ?? 0}</button>
            </div>
            <span>{pct(p.id)}</span>
            <button className="icon-btn" onClick={() => { if (confirm(`Remove ${p.name}?`)) setPlayers((x) => x.filter((y) => y.id !== p.id)); }} aria-label={`Remove ${p.name}`}>✕</button>
          </div>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>Your squad stays on this device only — nothing is uploaded. Export a CSV to back it up or share it with other coaches.</p>
    </div>
  );
}
