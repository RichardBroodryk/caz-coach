"use client";

import { useEffect, useRef, useState } from "react";
import type { Actor, Diagram, Pt } from "@/lib/types";

const COLORS = {
  a: "#173084",
  d: "#d7263d",
  n: "#f0be28",
  c: "#111827",
  b: "#7b8aa3",
};

function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function pointAt(actor: Actor, frame: number): Pt {
  const p = actor.p;
  return p[Math.min(frame, p.length - 1)];
}

function lerp(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

interface Props {
  diagram: Diagram;
  autoPlay?: boolean;
  controls?: boolean;
  className?: string;
  title?: string;
  /** play only while hovered/focused (used in grids) */
  hoverPlay?: boolean;
}

export default function PitchDiagram({ diagram: d, autoPlay = true, controls = true, className, title, hoverPlay = false }: Props) {
  const [playing, setPlaying] = useState(autoPlay && !hoverPlay);
  const [speed, setSpeed] = useState(1);
  const [t, setT] = useState(0); // continuous frame time
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const tRef = useRef(0);
  const ms = d.ms ?? 900;
  const hold = 1.2; // frames of pause at the end of the loop
  const total = d.frames - 1 + hold;

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) {
      last.current = null;
      return;
    }
    const step = (now: number) => {
      if (last.current != null) {
        const dt = (now - last.current) / ms;
        tRef.current = (tRef.current + dt * speed) % total;
        setT(tRef.current);
      }
      last.current = now;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [playing, speed, ms, total]);

  const frame = Math.min(Math.floor(t), d.frames - 1);
  const next = Math.min(frame + 1, d.frames - 1);
  const k = t >= d.frames - 1 ? 0 : ease(t - Math.floor(t));

  const pos: Record<string, Pt> = {};
  for (const a of d.actors) pos[a.id] = lerp(pointAt(a, frame), pointAt(a, next), k);

  const framePos = (f: number, id: string): Pt => {
    const a = d.actors.find((x) => x.id === id);
    return a ? pointAt(a, f) : [0, 0];
  };
  const holderAt = (h: string | Pt, f: number): Pt => (typeof h === "string" ? framePos(f, h) : h);

  let ball: Pt | null = null;
  let ballScale = 1;
  if (d.ball && d.ball.length) {
    const from = d.ball[Math.min(frame, d.ball.length - 1)];
    const to = d.ball[Math.min(next, d.ball.length - 1)];
    if (typeof from === "string" && from === to) {
      ball = pos[from] ?? holderAt(from, frame);
    } else {
      const start = holderAt(from, frame);
      const end = holderAt(to, next);
      ball = lerp(start, end, k);
      const dist = Math.hypot(end[0] - start[0], end[1] - start[1]);
      if (dist > 9) ballScale = 1 + 0.9 * Math.sin(Math.PI * k); // a lofted hit or throw: show the ball in the air
    }
  }

  const size = Math.max(d.w, d.h);
  const r = Math.min(1.1, Math.max(0.42, size / 34));
  const pad = r * 2.2;
  const vb = `${-pad} ${-pad} ${d.w + pad * 2} ${d.h + pad * 2}`;

  // trails: attackers' full paths
  const trails = d.actors
    .filter((a) => a.p.length > 1 && (a.t === "a" || a.t === "d"))
    .map((a) => ({ id: a.id, t: a.t, pts: a.p }));

  const stripes = Math.max(4, Math.round(d.h / 4));

  return (
    <figure
      className={`pitch ${className ?? ""}`}
      onMouseEnter={hoverPlay ? () => setPlaying(true) : undefined}
      onMouseLeave={hoverPlay ? () => setPlaying(false) : undefined}
    >
      <svg viewBox={vb} role="img" aria-label={title ? `Animated diagram: ${title}` : "Animated drill diagram"} preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker id="arrow-a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={COLORS.a} opacity="0.55" />
          </marker>
          <marker id="arrow-d" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={COLORS.d} opacity="0.55" />
          </marker>
        </defs>
        <rect x={-pad} y={-pad} width={d.w + pad * 2} height={d.h + pad * 2} fill="#2f8f4e" rx={r} />
        {Array.from({ length: stripes }).map((_, i) =>
          i % 2 === 0 ? <rect key={i} x={-pad} y={-pad + ((d.h + pad * 2) / stripes) * i} width={d.w + pad * 2} height={(d.h + pad * 2) / stripes} fill="#34995a" /> : null,
        )}
        <rect x={0} y={0} width={d.w} height={d.h} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={r * 0.12} strokeDasharray={`${r * 0.6} ${r * 0.5}`} />
        {d.strips?.map((st, i) => (
          <rect key={`s${i}`} x={st.x} y={st.y} width={st.w} height={st.h} fill="#d8c48f" stroke="#b9a46b" strokeWidth={r * 0.08} rx={r * 0.15} />
        ))}
        {d.zones?.map((z, i) => (
          <g key={i}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.65)" strokeWidth={r * 0.1} />
            {z.label && (
              <text x={z.x + z.w / 2} y={z.y + z.h / 2} fill="rgba(255,255,255,0.85)" fontSize={r * 0.95} textAnchor="middle" dominantBaseline="middle" fontWeight={600}>
                {z.label}
              </text>
            )}
          </g>
        ))}
        {d.lines?.map((l, i) => (
          <g key={i}>
            <line x1={0} x2={d.w} y1={l.y} y2={l.y} stroke="#fff" strokeWidth={r * 0.16} />
            {l.label && (
              <text x={d.w - r * 0.4} y={l.y - r * 0.45} fill="#fff" fontSize={r * 0.85} textAnchor="end" fontWeight={600}>
                {l.label}
              </text>
            )}
          </g>
        ))}
        {trails.map((tr) => (
          <polyline
            key={tr.id}
            points={tr.pts.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke={tr.t === "a" ? COLORS.a : COLORS.d}
            strokeOpacity={0.45}
            strokeWidth={r * 0.18}
            strokeDasharray={`${r * 0.5} ${r * 0.35}`}
            markerEnd={`url(#arrow-${tr.t})`}
          />
        ))}
        {d.stumps?.map((sp, i) => (
          <g key={`st${i}`}>
            {[-1, 0, 1].map((o) => (
              <rect key={o} x={sp[0] + o * r * 0.32 - r * 0.09} y={sp[1] - r * 0.75} width={r * 0.18} height={r * 1.1} fill="#fff" stroke="#7a6a3c" strokeWidth={r * 0.04} />
            ))}
            <rect x={sp[0] - r * 0.45} y={sp[1] - r * 0.85} width={r * 0.9} height={r * 0.12} fill="#f3e6c4" />
          </g>
        ))}
        {d.cones?.map((c, i) => (
          <polygon key={i} points={`${c[0]},${c[1] - r * 0.6} ${c[0] - r * 0.45},${c[1] + r * 0.35} ${c[0] + r * 0.45},${c[1] + r * 0.35}`} fill="#ff8a1f" stroke="#c45f00" strokeWidth={r * 0.06} />
        ))}
        {d.actors.map((a) => {
          const [x, y] = pos[a.id];
          const isDown = a.down?.includes(t >= d.frames - 1 ? d.frames - 1 : k > 0.5 ? next : frame);
          const isUp = a.up?.includes(k > 0.5 ? next : frame);
          if (a.t === "b") {
            return (
              <g key={a.id}>
                <rect x={x - r * 1.1} y={y - r * 0.55} width={r * 2.2} height={r * 1.1} rx={r * 0.45} fill={COLORS.b} stroke="#4b5970" strokeWidth={r * 0.1} />
              </g>
            );
          }
          return (
            <g key={a.id}>
              {isUp && <circle cx={x} cy={y} r={r * 1.55} fill="none" stroke="#f0be28" strokeWidth={r * 0.2} />}
              {isDown ? (
                <ellipse cx={x} cy={y} rx={r * 1.45} ry={r * 0.62} fill={COLORS[a.t]} stroke="#fff" strokeWidth={r * 0.14} opacity={0.9} />
              ) : (
                <circle cx={x} cy={y} r={r} fill={COLORS[a.t]} stroke="#fff" strokeWidth={r * 0.16} />
              )}
              {a.t === "c" && (
                <text x={x} y={y + r * 0.05} fill="#fff" fontSize={r * 1.1} textAnchor="middle" dominantBaseline="middle" fontWeight={700}>
                  C
                </text>
              )}
              {a.s && <rect x={x + r * 0.7} y={y - r * 1.4} width={r * 0.42} height={r * 1.9} rx={r * 0.15} fill="#e9d29a" stroke="#8a6a2c" strokeWidth={r * 0.06} transform={`rotate(25 ${x + r * 0.9} ${y - r * 0.45})`} />}
            </g>
          );
        })}
        {ball && (
          <circle cx={ball[0] + r * 0.7} cy={ball[1] - r * 0.5} r={r * 0.36 * ballScale} fill="#c8102e" stroke="#fff" strokeWidth={r * 0.07} />
        )}
      </svg>
      {controls && (
        <figcaption className="pitch-controls">
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause animation" : "Play animation"}>
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              const nt = (Math.floor(tRef.current) + 1) % d.frames;
              tRef.current = nt;
              setT(nt);
            }}
          >
            Step
          </button>
          <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}>
            {speed === 1 ? "Slow-mo" : "Normal speed"}
          </button>
          <span className="pitch-key">
            <i className="dot dot-a" /> Batting <i className="dot dot-d" /> Fielding <i className="dot dot-n" /> Bowler
          </span>
        </figcaption>
      )}
    </figure>
  );
}
