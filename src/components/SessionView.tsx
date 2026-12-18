"use client";

import { useMemo, useState } from "react";
import PitchDiagram from "./PitchDiagram";
import PitchMode from "./PitchMode";
import { DRILL_MAP } from "@/data/drills";
import { alternatives, encodeSession, rescale, sessionNotes, swapBlock, totalMinutes } from "@/lib/generator";
import { useStored, uid, type SavedSession } from "@/lib/store";
import { AGE_GROUPS, CATEGORY_LABEL, CONTACT_LABEL, type Session } from "@/lib/types";

interface Props {
  session: Session;
  onChange?: (s: Session) => void;
  onShuffle?: () => void;
}

function fmt(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}` : `${m}'`;
}

export default function SessionView({ session, onChange, onShuffle }: Props) {
  const [pitchMode, setPitchMode] = useState(false);
  const [openSwap, setOpenSwap] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [, setSaved] = useStored<SavedSession[]>("sessions", []);
  const editable = !!onChange;
  const total = totalMinutes(session);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/session/?s=${encodeSession(session)}`;
  }, [session]);

  const update = (s: Session) => onChange?.({ ...s, notes: sessionNotes(s.input, s.blocks) });

  const changeMinutes = (i: number, delta: number) => {
    const blocks = session.blocks.map((b, j) => {
      if (j !== i) return b;
      const d = b.drillId ? DRILL_MAP[b.drillId] : undefined;
      const lo = d ? Math.max(2, d.minMins - 3) : 1;
      const hi = d ? d.maxMins + 10 : 5;
      return { ...b, minutes: Math.max(lo, Math.min(hi, b.minutes + delta)) };
    });
    update({ ...session, blocks });
  };

  const remove = (i: number) => update({ ...session, blocks: session.blocks.filter((_, j) => j !== i) });

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= session.blocks.length) return;
    const blocks = [...session.blocks];
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    update({ ...session, blocks });
  };

  const save = () => {
    setSaved((prev) => [{ id: uid(), savedAt: new Date().toISOString(), session }, ...prev].slice(0, 200));
    flash("Saved to My sessions");
  };

  const share = async () => {
    const text = `${session.title} — cricket session from CAZ-Coach`;
    try {
      if (navigator.share) {
        await navigator.share({ title: session.title, text, url: shareUrl });
        return;
      }
    } catch {
      /* user cancelled */
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      flash("Link copied — paste it in your coaches' WhatsApp group");
    } catch {
      window.prompt("Copy this link", shareUrl);
    }
  };

  let clock = 0;
  const contactMax = Math.max(0, ...session.blocks.map((b) => (b.drillId ? DRILL_MAP[b.drillId]?.contact ?? 0 : 0)));

  return (
    <div>
      <div className="session-head">
        <div>
          <h2 style={{ marginBottom: 2 }}>{session.title}</h2>
          <div className="meta">
            <span className="pill">{AGE_GROUPS[session.input.age]}</span>
            <span className="pill">{session.input.squad} players</span>
            <span className="pill">{total} min</span>
            <span className={`pill ${contactMax >= 3 ? "red" : contactMax >= 1 ? "gold" : "green"}`}>{CONTACT_LABEL[contactMax as 0 | 1 | 2 | 3]}</span>
            {session.input.weather && session.input.weather !== "dry" && <span className="pill">{session.input.weather} weather</span>}
          </div>
        </div>
        <div className="toolbar no-print">
          <button className="btn btn-gold" onClick={() => setPitchMode(true)}>
            ▶ Pitch Mode
          </button>
          <button className="btn btn-ghost btn-sm" onClick={save}>
            Save
          </button>
          <button className="btn btn-ghost btn-sm" onClick={share}>
            Share
          </button>
          <a className="btn btn-ghost btn-sm" href={`https://wa.me/?text=${encodeURIComponent(`${session.title}: ${shareUrl}`)}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>
            Print
          </button>
          {onShuffle && (
            <button className="btn btn-ghost btn-sm" onClick={onShuffle} title="Same settings, different drills">
              Shuffle
            </button>
          )}
        </div>
      </div>

      {editable && (
        <div className="card no-print" style={{ padding: 14, marginBottom: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <strong>Who turned up?</strong>
          <span className="muted small">Change today&apos;s numbers and every group re-sizes.</span>
          <div className="stepper" style={{ marginLeft: "auto" }}>
            <button aria-label="One fewer player" onClick={() => update(rescale(session, Math.max(2, session.input.squad - 1)))}>
              −
            </button>
            <input aria-label="Players today" type="number" value={session.input.squad} onChange={(e) => update(rescale(session, Math.max(2, Math.min(60, +e.target.value || 2))))} />
            <button aria-label="One more player" onClick={() => update(rescale(session, Math.min(60, session.input.squad + 1)))}>
              +
            </button>
          </div>
        </div>
      )}

      {session.notes.length > 0 && (
        <div className="session-notes">
          {session.notes.map((n, i) => (
            <div key={i} className="notice">
              {n}
            </div>
          ))}
        </div>
      )}

      <div className="timeline">
        {session.blocks.map((b, i) => {
          const start = clock;
          clock += b.minutes;
          if (b.kind === "water") {
            return (
              <div key={i} className="water">
                <span style={{ fontSize: "1.3rem" }}>💧</span> {fmt(start)} · Water break · {b.minutes} min
                {editable && (
                  <span className="block-actions no-print" style={{ marginLeft: "auto" }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => remove(i)}>
                      Remove
                    </button>
                  </span>
                )}
              </div>
            );
          }
          const d = b.drillId ? DRILL_MAP[b.drillId] : undefined;
          if (!d) return null;
          const alts = openSwap === i ? alternatives(session, i) : [];
          const open = expanded[i] ?? true;
          return (
            <article key={`${i}-${d.id}`} className="block">
              <div className="block-top">
                <div className="block-time">
                  <b>{fmt(start)}</b>
                  <span>{b.minutes} min</span>
                </div>
                <div>
                  <h3>{d.name}</h3>
                  <div className="meta" style={{ marginTop: 0 }}>
                    <span className="pill">{CATEGORY_LABEL[d.cat]}</span>
                    {b.groups && b.groups > 1 ? (
                      <span className="pill gold">{b.groupSize === 2 ? `${b.groups} pairs` : `${b.groups} groups of ${b.groupSize}`}</span>
                    ) : (
                      <span className="pill gold">Whole squad</span>
                    )}
                    <span className="pill">{d.area}</span>
                    {d.contact >= 2 && <span className="pill red">{d.contact === 3 ? "Hard ball, full pace" : "Hard ball"}</span>}
                  </div>
                </div>
                <div className="block-actions no-print">
                  {editable && (
                    <>
                      <button className="btn btn-ghost btn-sm" onClick={() => changeMinutes(i, -1)} aria-label="One minute less">
                        −1&apos;
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => changeMinutes(i, 1)} aria-label="One minute more">
                        +1&apos;
                      </button>
                      {d.cat !== "cooldown" && (
                        <button className="btn btn-ghost btn-sm" onClick={() => setOpenSwap(openSwap === i ? null : i)}>
                          Swap
                        </button>
                      )}
                      <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} aria-label="Move up">
                        ↑
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} aria-label="Move down">
                        ↓
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(i)} aria-label="Remove">
                        ✕
                      </button>
                    </>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={() => setExpanded((e) => ({ ...e, [i]: !open }))}>
                    {open ? "Less" : "More"}
                  </button>
                </div>
              </div>
              {openSwap === i && (
                <div className="swap-menu">
                  <strong className="small">Swap for:</strong>
                  {alts.length === 0 ? (
                    <p className="small muted" style={{ margin: "6px 0 0" }}>
                      No other drills fit this age group, ball level and kit.
                    </p>
                  ) : (
                    <div className="chips">
                      {alts.slice(0, 8).map((a) => (
                        <button
                          key={a.id}
                          className="chip"
                          onClick={() => {
                            update(swapBlock(session, i, a.id));
                            setOpenSwap(null);
                          }}
                        >
                          {a.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {open && (
                <div className="block-body">
                  <PitchDiagram diagram={d.diagram} title={d.name} />
                  <div className="details">
                    <p style={{ margin: 0 }}>{d.summary}</p>
                    {b.note && (
                      <div className="notice info" style={{ marginTop: 10 }}>
                        {b.note}
                      </div>
                    )}
                    <h4>Set-up</h4>
                    <ul>
                      {d.setup.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <h4>How it runs</h4>
                    <ol>
                      {d.run.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <h4>Coaching points</h4>
                    <ul className="cue-list">
                      {d.points.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <div className="grid-2" style={{ gap: 12 }}>
                      <div>
                        <h4>Make it harder</h4>
                        <ul>
                          {d.prog.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4>Make it easier</h4>
                        <ul>
                          {d.reg.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    {d.kit.length > 0 && (
                      <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
                        Kit: {d.kit.join(", ")}
                      </p>
                    )}
                    {d.safety && <div className="safety">⚠ {d.safety}</div>}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {pitchMode && <PitchMode session={session} onClose={() => setPitchMode(false)} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
