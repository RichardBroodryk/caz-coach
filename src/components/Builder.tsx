"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import SessionView from "./SessionView";
import { buildSession, defaultContact, newSeed } from "@/lib/generator";
import { useStored } from "@/lib/store";
import { AGE_GROUPS, CONTACT_LABEL, THEMES, type ContactLevel, type Kit, type Session, type SessionInput, type Theme } from "@/lib/types";

const KIT: Kit[] = ["cones", "stumps", "bats", "soft balls", "hard balls", "helmets & pads", "nets", "bibs"];
const DURATIONS = [45, 60, 75, 90];
const WEATHER: { id: NonNullable<SessionInput["weather"]>; label: string }[] = [
  { id: "dry", label: "☀ Dry" },
  { id: "wet", label: "🌧 Wet" },
  { id: "hot", label: "🔥 Hot" },
  { id: "cold", label: "❄ Cold" },
];

interface Prefs {
  age: number;
  squad: number;
  minutes: number;
  kit: Kit[];
  coaches: number;
}

function weatherFromForecast(temp: number, rain: number, code: number): NonNullable<SessionInput["weather"]> {
  if (rain > 0.2 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "wet";
  if (temp >= 27) return "hot";
  if (temp <= 6) return "cold";
  return "dry";
}

export default function Builder() {
  const params = useSearchParams();
  const [prefs, setPrefs, prefsReady] = useStored<Prefs>("prefs", { age: 4, squad: 12, minutes: 60, kit: ["cones", "stumps", "bats", "soft balls"], coaches: 2 });
  const [age, setAge] = useState(4);
  const [squad, setSquad] = useState(12);
  const [minutes, setMinutes] = useState(60);
  const [themes, setThemes] = useState<Theme[]>(["drives", "catching"]);
  const [contact, setContact] = useState<ContactLevel>(2);
  const [kit, setKit] = useState<Kit[]>(["cones", "stumps", "bats", "soft balls"]);
  const [coaches, setCoaches] = useState(2);
  const [weather, setWeather] = useState<NonNullable<SessionInput["weather"]>>("dry");
  const [forecast, setForecast] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  // load saved preferences, then any prefill from the URL (season planner links)
  useEffect(() => {
    if (!prefsReady || loaded.current) return;
    loaded.current = true;
    let a = prefs.age;
    setSquad(prefs.squad);
    setMinutes(prefs.minutes);
    setKit(prefs.kit);
    setCoaches(prefs.coaches);
    const qa = params.get("age");
    if (qa && AGE_GROUPS.includes(qa as (typeof AGE_GROUPS)[number])) a = AGE_GROUPS.indexOf(qa as (typeof AGE_GROUPS)[number]);
    setAge(a);
    setContact(defaultContact(a));
    const qm = Number(params.get("mins"));
    if (qm) setMinutes(qm);
    const qt = params.get("themes");
    if (qt) setThemes(qt.split(",").filter((t) => THEMES.some((x) => x.id === t)) as Theme[]);
    const qc = params.get("contact");
    if (qc !== null && ["0", "1", "2", "3"].includes(qc)) setContact(Number(qc) as ContactLevel);
    if (params.get("go") === "1") {
      setTimeout(() => document.getElementById("build-btn")?.click(), 50);
    }
  }, [prefsReady, prefs, params]);

  const toggleTheme = (t: Theme) =>
    setThemes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : cur.length >= 3 ? [...cur.slice(1), t] : [...cur, t]));

  const toggleKit = (k: Kit) => setKit((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  const build = (seed = newSeed()) => {
    const include = params.get("with") ?? undefined;
    const input: SessionInput = { age, squad, minutes, themes, contact, kit, coaches, seed, weather, include };
    const s = buildSession(input);
    setSession(s);
    setPrefs({ age, squad, minutes, kit, coaches });
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const useForecast = () => {
    if (!navigator.geolocation) {
      setForecast("Location isn't available on this device.");
      return;
    }
    setForecast("Checking the forecast…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}&current=temperature_2m,precipitation,weather_code`;
          const res = await fetch(url);
          const j = await res.json();
          const c = j.current;
          const w = weatherFromForecast(c.temperature_2m, c.precipitation, c.weather_code);
          setWeather(w);
          setForecast(`Now: ${Math.round(c.temperature_2m)}°C${c.precipitation > 0 ? `, ${c.precipitation}mm rain` : ""} — set to ${w}.`);
        } catch {
          setForecast("Couldn't load the forecast. Pick the weather yourself.");
        }
      },
      () => setForecast("Location permission was declined. Pick the weather yourself."),
      { timeout: 8000 },
    );
  };

  const maxSafe = defaultContact(age);

  return (
    <div className="container builder-grid">
      <aside className="card sticky">
        <div className="field">
          <span className="label">Age group</span>
          <div className="chips">
            {AGE_GROUPS.map((g, i) => (
              <button
                key={g}
                className={`chip ${age === i ? "on" : ""}`}
                onClick={() => {
                  setAge(i);
                  setContact(defaultContact(i));
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="field">
            <label htmlFor="squad">Players</label>
            <div className="stepper">
              <button aria-label="Fewer players" onClick={() => setSquad((s) => Math.max(2, s - 1))}>−</button>
              <input id="squad" type="number" value={squad} onChange={(e) => setSquad(Math.max(2, Math.min(60, +e.target.value || 2)))} />
              <button aria-label="More players" onClick={() => setSquad((s) => Math.min(60, s + 1))}>+</button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="coaches">Coaches</label>
            <div className="stepper">
              <button aria-label="Fewer coaches" onClick={() => setCoaches((s) => Math.max(1, s - 1))}>−</button>
              <input id="coaches" type="number" value={coaches} onChange={(e) => setCoaches(Math.max(1, Math.min(8, +e.target.value || 1)))} />
              <button aria-label="More coaches" onClick={() => setCoaches((s) => Math.min(8, s + 1))}>+</button>
            </div>
          </div>
        </div>
        <div className="field">
          <span className="label">Session length</span>
          <div className="chips">
            {DURATIONS.map((d) => (
              <button key={d} className={`chip ${minutes === d ? "on" : ""}`} onClick={() => setMinutes(d)}>
                {d} min
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="label">
            Focus <span className="hint">pick up to 3</span>
          </span>
          <div className="chips">
            {THEMES.map((t) => (
              <button key={t.id} className={`chip gold ${themes.includes(t.id) ? "on" : ""}`} onClick={() => toggleTheme(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="contact">Ball & protection level</label>
          <select id="contact" value={contact} onChange={(e) => setContact(Number(e.target.value) as ContactLevel)}>
            {([0, 1, 2, 3] as ContactLevel[]).map((c) => (
              <option key={c} value={c}>
                {CONTACT_LABEL[c]}
                {c === maxSafe ? " (default for this age)" : ""}
              </option>
            ))}
          </select>
          {contact > maxSafe && <p className="notice small" style={{ marginTop: 8 }}>That&apos;s above our default for {AGE_GROUPS[age]}. Check your board&apos;s age-group rules and make sure helmets are worn with a hard ball.</p>}
        </div>
        <div className="field">
          <span className="label">Kit you have</span>
          <div className="chips">
            {KIT.map((k) => (
              <button key={k} className={`chip ${kit.includes(k) ? "on" : ""}`} onClick={() => toggleKit(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="label">Weather</span>
          <div className="chips">
            {WEATHER.map((w) => (
              <button key={w.id} className={`chip ${weather === w.id ? "on" : ""}`} onClick={() => setWeather(w.id)}>
                {w.label}
              </button>
            ))}
            <button className="chip" onClick={useForecast}>
              📍 Use my forecast
            </button>
          </div>
          {forecast && <p className="small muted" style={{ margin: "8px 0 0" }}>{forecast}</p>}
        </div>
        <button id="build-btn" className="btn btn-gold" style={{ width: "100%", fontSize: "1.1rem" }} onClick={() => build()}>
          Build my session
        </button>
      </aside>

      <section ref={resultRef} style={{ scrollMarginTop: 80 }}>
        {session ? (
          <SessionView session={session} onChange={setSession} onShuffle={() => build()} />
        ) : (
          <div className="empty">
            <div style={{ fontSize: "3rem" }}>🏉</div>
            <h2 style={{ color: "var(--navy-900)" }}>Your session appears here</h2>
            <p>
              Pick the age group, numbers and focus, then press <strong>Build my session</strong>. You get a timed plan with animated drills, group sizes, coaching
              cues and safety notes — then run it from your phone in Pitch Mode.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
