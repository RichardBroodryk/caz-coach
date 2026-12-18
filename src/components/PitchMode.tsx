"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import PitchDiagram from "./PitchDiagram";
import { DRILL_MAP } from "@/data/drills";
import type { Session, SessionBlock } from "@/lib/types";

function blockName(b?: SessionBlock) {
  if (!b) return "";
  if (b.kind === "water") return "Water break";
  return b.drillId ? DRILL_MAP[b.drillId]?.name ?? "" : "";
}

function mmss(s: number) {
  const neg = s < 0;
  const a = Math.abs(Math.round(s));
  return `${neg ? "+" : ""}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
}

type WakeLockSentinelLike = { release: () => Promise<void> };

export default function PitchMode({ session, onClose }: { session: Session; onClose: () => void }) {
  const blocks = session.blocks;
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(blocks[0]?.minutes * 60 || 0);
  const [running, setRunning] = useState(false);
  const [voice, setVoice] = useState(true);
  const [finished, setFinished] = useState(false);
  const [cueIdx, setCueIdx] = useState(0);
  const lastTick = useRef<number | null>(null);
  const spoken = useRef<Set<string>>(new Set());
  const wake = useRef<WakeLockSentinelLike | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const block = blocks[i];
  const drill = block?.drillId ? DRILL_MAP[block.drillId] : undefined;
  const dur = (block?.minutes ?? 0) * 60;

  const say = useCallback(
    (text: string) => {
      if (!voice || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1;
      u.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    },
    [voice],
  );

  const beep = useCallback((times = 3) => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audio.current) audio.current = new Ctx();
      const ctx = audio.current;
      for (let n = 0; n < times; n++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = n === times - 1 ? 1320 : 880;
        o.connect(g);
        g.connect(ctx.destination);
        const t0 = ctx.currentTime + n * 0.28;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        o.start(t0);
        o.stop(t0 + 0.24);
      }
    } catch {
      /* no audio */
    }
  }, []);

  // keep the screen awake while the clock runs
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> } };
    if (running && nav.wakeLock && !wake.current) {
      nav.wakeLock.request("screen").then((w) => (wake.current = w)).catch(() => {});
    }
    if (!running && wake.current) {
      wake.current.release().catch(() => {});
      wake.current = null;
    }
  }, [running]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      wake.current?.release().catch(() => {});
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  // clock
  useEffect(() => {
    if (!running) {
      lastTick.current = null;
      return;
    }
    const id = setInterval(() => {
      const now = Date.now();
      if (lastTick.current != null) {
        const dt = (now - lastTick.current) / 1000;
        setLeft((l) => l - dt);
      }
      lastTick.current = now;
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  // announcements
  useEffect(() => {
    if (!running || !block) return;
    const key = (k: string) => `${i}:${k}`;
    const once = (k: string, fn: () => void) => {
      if (spoken.current.has(key(k))) return;
      spoken.current.add(key(k));
      fn();
    };
    const elapsed = dur - left;
    if (elapsed < 1.5) {
      once("start", () => say(block.kind === "water" ? `Water break. ${block.minutes} minutes.` : `${blockName(block)}. ${block.minutes} minutes. ${drill?.cues[0] ?? ""}`));
    }
    if (drill && drill.cues.length > 1) {
      const gap = Math.max(40, dur / (drill.cues.length + 1));
      const n = Math.floor(elapsed / gap);
      if (n >= 1 && n < drill.cues.length && left > 20) {
        once(`cue${n}`, () => {
          setCueIdx(n);
          say(drill.cues[n]);
        });
      }
    }
    if (dur >= 150 && left <= 60 && left > 55) once("1min", () => say("One minute left"));
    if (left <= 0) {
      once("end", () => {
        beep(3);
        const nb = blocks[i + 1];
        setTimeout(() => say(nb ? `Time. Next up: ${blockName(nb)}` : "Time. Session complete. Great work."), 900);
      });
    }
  }, [left, running, block, drill, dur, i, blocks, say, beep]);

  const go = (n: number) => {
    if (n < 0) return;
    if (n >= blocks.length) {
      setRunning(false);
      setFinished(true);
      return;
    }
    setI(n);
    setLeft(blocks[n].minutes * 60);
    setCueIdx(0);
    lastTick.current = null;
    // forget announcements for the block we are entering so they replay
    spoken.current = new Set([...spoken.current].filter((k) => !k.startsWith(`${n}:`)));
  };

  const pct = dur ? Math.min(100, Math.max(0, ((dur - left) / dur) * 100)) : 0;
  const next = blocks[i + 1];
  const elapsedTotal = blocks.slice(0, i).reduce((a, b) => a + b.minutes, 0);

  if (finished) {
    return (
      <div className="pm" role="dialog" aria-label="Session complete">
        <div className="pm-top">
          <span className="title">CAZ-Coach · Pitch Mode</span>
          <span className="grow" />
          <button className="pm-toggle" onClick={onClose}>
            Close
          </button>
        </div>
        <div style={{ flex: 1, display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div>
            <div style={{ fontSize: "4rem" }}>🏉</div>
            <h1>Session complete</h1>
            <p style={{ color: "#b9c5ec" }}>{session.title}</p>
            <div className="btn-row" style={{ justifyContent: "center", marginTop: 20 }}>
              <Link href="/squad/" className="btn btn-gold" onClick={onClose}>
                Mark attendance
              </Link>
              <button className="btn btn-ghost" onClick={onClose}>
                Back to the plan
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pm" role="dialog" aria-label="Pitch Mode">
      <div className="pm-top">
        <span className="title">
          {i + 1}/{blocks.length} · {elapsedTotal}&apos; of {session.blocks.reduce((a, b) => a + b.minutes, 0)}&apos;
        </span>
        <span className="grow" />
        <button className={`pm-toggle ${voice ? "on" : ""}`} onClick={() => setVoice((v) => !v)} aria-pressed={voice}>
          {voice ? "🔊 Voice on" : "🔇 Voice off"}
        </button>
        <button className="pm-toggle" onClick={onClose}>
          Exit
        </button>
      </div>
      <div className="pm-main">
        <div>
          <div className="pm-name">{blockName(block)}</div>
          {block?.groups && block.groups > 1 && (
            <div style={{ color: "#b9c5ec", fontWeight: 700 }}>
              {block.groups} groups of {block.groupSize}
            </div>
          )}
          <div className={`pm-clock ${left <= 0 ? "done" : left <= 60 ? "warn" : ""}`}>{left <= 0 ? mmss(left) : mmss(left)}</div>
          <div className="pm-bar">
            <i style={{ width: `${pct}%` }} />
          </div>
          {drill && <div className="pm-cue">{drill.cues[Math.min(cueIdx, drill.cues.length - 1)]}</div>}
          {block?.kind === "water" && <div className="pm-cue">Drink, breathe, and set up the next drill.</div>}
          {block?.note && <p style={{ color: "#f8e3a0" }}>{block.note}</p>}
          <p className="pm-next">{next ? <>Next: <strong>{blockName(next)}</strong> · {next.minutes} min</> : "Last block — finish strong."}</p>
        </div>
        <div>
          {drill && <PitchDiagram diagram={drill.diagram} title={drill.name} />}
          {drill && (
            <ul className="pm-points">
              {drill.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="pm-controls">
        <button onClick={() => go(i - 1)} disabled={i === 0}>
          ◀ Back
        </button>
        <button className="main" onClick={() => setRunning((r) => !r)}>
          {running ? "Pause" : left < dur ? "Resume" : "Start"}
        </button>
        <button onClick={() => setLeft((l) => l + 60)}>+1 min</button>
        <button onClick={() => go(i + 1)}>{i === blocks.length - 1 ? "Finish" : "Next ▶"}</button>
      </div>
    </div>
  );
}
