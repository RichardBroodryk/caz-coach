import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PitchDiagram from "@/components/PitchDiagram";
import { DRILLS, DRILL_MAP } from "@/data/drills";
import { site } from "@/lib/site";
import { AGE_GROUPS, CATEGORY_LABEL, CONTACT_LABEL } from "@/lib/types";

export function generateStaticParams() {
  return DRILLS.map((d) => ({ id: d.id }));
}

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const d = DRILL_MAP[id];
  if (!d) return {};
  const ages = `${AGE_GROUPS[d.ages[0]]}–${AGE_GROUPS[d.ages[1]]}`;
  return {
    title: `${d.name} — cricket drill for ${ages}`,
    description: `${d.summary} Animated diagram, set-up, coaching points and progressions. ${d.area}, ${d.players.min}+ players.`,
    alternates: { canonical: `${site.url}/drills/${d.id}/` },
  };
}

export default async function DrillPage({ params }: Params) {
  const { id } = await params;
  const d = DRILL_MAP[id];
  if (!d) notFound();
  const related = DRILLS.filter((x) => x.id !== d.id && x.themes.some((t) => d.themes.includes(t))).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: d.name,
    description: d.summary,
    totalTime: `PT${d.mins}M`,
    supply: d.kit.map((k) => ({ "@type": "HowToSupply", name: k })),
    step: d.run.map((r, i) => ({ "@type": "HowToStep", position: i + 1, text: r })),
  };
  return (
    <>
      <div className="page-head">
        <div className="container">
          <p className="small" style={{ marginBottom: 6 }}>
            <Link href="/drills/" style={{ color: "#f8e3a0" }}>Drill library</Link> · {CATEGORY_LABEL[d.cat]}
          </p>
          <h1>{d.name}</h1>
          <p>{d.summary}</p>
        </div>
      </div>
      <div className="container drill-detail">
        <div>
          <PitchDiagram diagram={d.diagram} title={d.name} />
          <div className="meta" style={{ marginTop: 14 }}>
            <span className="pill gold">{AGE_GROUPS[d.ages[0]]}–{AGE_GROUPS[d.ages[1]]}</span>
            <span className="pill">{d.players.min}–{d.players.max} per group (best: {d.players.ideal})</span>
            <span className="pill">{d.mins} min</span>
            <span className="pill">{d.area}</span>
            <span className={`pill ${d.contact >= 3 ? "red" : d.contact >= 1 ? "gold" : "green"}`}>{CONTACT_LABEL[d.contact]}</span>
          </div>
          <div className="btn-row" style={{ marginTop: 18 }}>
            <Link className="btn btn-gold" href={`/build/?themes=${d.themes.slice(0, 2).join(",")}&with=${d.id}&go=1`}>
              Build a session with this drill
            </Link>
          </div>
        </div>
        <div className="card details">
          <h4 style={{ marginTop: 0 }}>Set-up</h4>
          <ul>{d.setup.map((s) => <li key={s}>{s}</li>)}</ul>
          <h4>How it runs</h4>
          <ol>{d.run.map((s) => <li key={s}>{s}</li>)}</ol>
          <h4>Coaching points</h4>
          <ul className="cue-list">{d.points.map((s) => <li key={s}>{s}</li>)}</ul>
          <h4>Say this at training</h4>
          <ul>{d.cues.map((s) => <li key={s}>&ldquo;{s}&rdquo;</li>)}</ul>
          <h4>Make it harder</h4>
          <ul>{d.prog.map((s) => <li key={s}>{s}</li>)}</ul>
          <h4>Make it easier</h4>
          <ul>{d.reg.map((s) => <li key={s}>{s}</li>)}</ul>
          {d.kit.length > 0 && <><h4>Kit</h4><p style={{ margin: 0 }}>{d.kit.join(", ")}</p></>}
          {d.safety && <div className="safety">⚠ {d.safety}</div>}
        </div>
      </div>
      {related.length > 0 && (
        <div className="container" style={{ paddingBottom: 50 }}>
          <h2>Related drills</h2>
          <div className="drill-grid">
            {related.map((r) => (
              <Link key={r.id} href={`/drills/${r.id}/`} className="drill-card">
                <PitchDiagram diagram={r.diagram} controls={false} hoverPlay title={r.name} />
                <div className="body">
                  <h3>{r.name}</h3>
                  <p>{r.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
