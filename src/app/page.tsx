import Link from "next/link";
import PitchDiagram from "@/components/PitchDiagram";
import { DRILLS, DRILL_MAP } from "@/data/drills";
import { site } from "@/lib/site";

const FEATURES = [
  { ico: "⚡", t: "A full session in 30 seconds", d: "Age group, numbers, focus — done. Warm-up to cool-down, timed to the minute, with water breaks and group sizes worked out." },
  { ico: "🎬", t: "Every drill moves", d: "Animated pitch diagrams show exactly who runs where and when the ball goes. Pause, step through, or play in slow motion." },
  { ico: "📱", t: "Pitch Mode", d: "Run training from your phone: big countdown clock, coaching cues read aloud, a beep at the end of each block, and the screen stays awake." },
  { ico: "🛡️", t: "Safe by age", d: "Ball levels follow the age group — soft balls for minis, hard balls only with helmets and pads — with safety notes on every hard-ball drill." },
  { ico: "🧠", t: "AI Coach", d: "Describe what went wrong at the weekend. Get the likely causes, a session to fix it, and a message for the parents." },
  { ico: "📅", t: "Season planner & squad", d: "A phased plan for the whole block, attendance in two taps, and sessions that re-size to whoever turned up tonight." },
];

export default function Home() {
  const hero = DRILL_MAP["hit-the-gaps"];
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <img className="hero-logo" src="/brand/logo.png" alt="CAZ-Coach" width={1000} height={360} />
            <span className="badge">FREE FOR 7 DAYS · CRICKET</span>
            <h1>
              Tonight&apos;s training, <span>sorted in 30 seconds.</span>
            </h1>
            <p className="lead">
              CAZ-Coach builds a complete, age-safe cricket session for the players who actually turned up — with animated drills you can run straight from your phone.
            </p>
            <div className="btn-row">
              <Link className="btn btn-gold" href="/build/">Start your free week</Link>
              <Link className="btn btn-ghost" href="/drills/">See the drills</Link>
            </div>
            <p className="small" style={{ color: "#b9dcc6", marginTop: 14 }}>No card needed. Works offline at the field. {DRILLS.length} drills from U8 to senior.</p>
          </div>
          <div className="hero-card">
            <PitchDiagram diagram={hero.diagram} controls={false} title={hero.name} />
            <div className="cap">▶ {hero.name}: pick the gap, keep it on the ground.</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="center">Built for the coach with 20 minutes to plan and 20 kids waiting</h2>
          <p className="center muted" style={{ maxWidth: 680, margin: "0 auto 28px" }}>
            Most coaches plan on the drive to the club. CAZ-Coach turns that into a plan that looks like a pro made it.
          </p>
          <div className="grid-3">
            {FEATURES.map((f) => (
              <div key={f.t} className="feature">
                <div className="ico">{f.ico}</div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container grid-2" style={{ alignItems: "center" }}>
          <div>
            <h2>Three taps, then coach</h2>
            <ol style={{ paddingLeft: 20, fontSize: "1.05rem" }}>
              <li><strong>Pick</strong> the age group, numbers, focus and kit — even the weather.</li>
              <li><strong>Tweak</strong> it: swap any drill, change minutes, re-size groups when three more arrive late.</li>
              <li><strong>Press Pitch Mode</strong> and put your phone in your pocket. It counts you down and calls the cues.</li>
            </ol>
            <p className="muted">Share the plan to your assistant coaches&apos; WhatsApp in one tap, or print it for the clipboard.</p>
            <Link className="btn btn-navy" href="/build/">Try it now</Link>
          </div>
          <div className="card">
            <PitchDiagram diagram={DRILL_MAP["long-barrier"].diagram} title="Long barrier" />
            <p className="small muted" style={{ margin: "8px 0 0" }}>The Long Barrier — the first fielding skill every junior should learn.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="center">What you get that a drill PDF can&apos;t do</h2>
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="compare">
              <thead>
                <tr><th /><th>Drill PDFs & videos</th><th>Typical coaching apps</th><th>CAZ-Coach</th></tr>
              </thead>
              <tbody>
                {[
                  ["Whole session planned for you, timed", "no", "some", "yes"],
                  ["Groups sized to tonight's numbers", "no", "no", "yes"],
                  ["Animated diagrams for every drill", "no", "some", "yes"],
                  ["Ball level set by age group", "no", "some", "yes"],
                  ["Runs the session for you (timer + voice)", "no", "no", "yes"],
                  ["Fix-a-problem AI Coach", "no", "no", "yes"],
                  ["Works offline at the field", "yes", "some", "yes"],
                ].map(([f, a, b, c]) => (
                  <tr key={f}>
                    <td>{f}</td>
                    {[a, b, c].map((v, i) => (
                      <td key={i} className={v === "yes" ? "yes" : v === "no" ? "no" : ""}>{v === "yes" ? "✓" : v === "no" ? "—" : "Some"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container center">
          <h2>Free for 7 days, then {site.price} for your first year</h2>
          <p className="muted" style={{ maxWidth: 640, margin: "0 auto 20px" }}>
            Try everything for a week with just your email. No card needed. After 7 days the app locks until you choose full access. From the second year it&apos;s {site.renewalPrice} a year.
          </p>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <Link className="btn btn-gold" href="/start/">Start your free week</Link>
            <Link className="btn btn-ghost" href="/pricing/">See what you get</Link>
          </div>
        </div>
      </section>
    </>
  );
}
