import { DRILLS, DRILL_MAP } from "@/data/drills";
import { AGE_GROUPS, THEMES, type ContactLevel, type Drill, type Session, type SessionBlock, type SessionInput, type Theme } from "./types";

/* ---------- seeded random ---------- */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newSeed() {
  return Math.floor(Math.random() * 1e9);
}

/** default ball level by age group index. Coaches can change it; boards differ. */
export function defaultContact(age: number): ContactLevel {
  if (age <= 1) return 1; // U8-U9 safety ball
  if (age <= 5) return 2; // U10-U13 hard ball, controlled
  return 3;
}

export function themeLabel(t: Theme) {
  return THEMES.find((x) => x.id === t)?.label ?? t;
}

export function eligible(d: Drill, input: SessionInput) {
  if (input.age < d.ages[0] || input.age > d.ages[1]) return false;
  if (d.contact > input.contact) return false;
  if (input.squad < d.players.min) return false;
  // cones, stumps and bibs can be swapped for any markers or shirts, so only "real" kit is required
  if (!d.kit.every((k) => k === "cones" || k === "bibs" || k === "stumps" || input.kit.includes(k))) return false;
  return true;
}

export function grouping(d: Drill, squad: number) {
  if (d.cat === "warmup" && d.id === "dynamic-lines") return { groups: 1, groupSize: squad };
  if (d.cat === "cooldown") return { groups: 1, groupSize: squad };
  let groups = Math.max(1, Math.round(squad / d.players.ideal));
  while (groups > 1 && Math.ceil(squad / groups) < d.players.min) groups--;
  while (Math.ceil(squad / groups) > d.players.max) groups++;
  return { groups, groupSize: Math.ceil(squad / groups) };
}

function scoreDrill(d: Drill, themes: Theme[], r: () => number) {
  const overlap = d.themes.filter((t) => themes.includes(t)).length;
  const primary = themes.length && d.themes[0] && themes.includes(d.themes[0]) ? 1.5 : 0;
  return overlap * 3 + primary + r() * 2.2;
}

const SKILL_CATS = new Set(["batting", "running", "bowling", "spin", "fielding", "catching", "keeping", "conditioning"]);

export function buildSession(input: SessionInput, title?: string): Session {
  const r = rng(input.seed);
  const themes = input.themes.length ? input.themes : (["drives", "catching", "fun"] as Theme[]);
  const used = new Set<string>();
  const total = Math.max(30, Math.min(120, input.minutes));
  const hot = input.weather === "hot";

  // time budget
  let warm = input.weather === "cold" ? Math.max(8, Math.round(total * 0.16)) : Math.max(6, Math.round(total * 0.13));
  if (input.age <= 2) warm = Math.min(warm, 8);
  const cool = total >= 50 ? 5 : 3;
  const waterEvery = hot ? 18 : 25;
  const waterCount = Math.max(0, Math.floor((total - 10) / waterEvery));
  const water = waterCount * 2;
  const main = total - warm - cool - water;
  let gameMins = Math.max(8, Math.round(total * (input.age <= 4 ? 0.35 : 0.28)));
  if (gameMins > main - 8) gameMins = Math.max(6, main - 8);
  const skillMins = main - gameMins;

  const pick = (cands: Drill[]) => {
    const scored = cands.filter((d) => !used.has(d.id)).map((d) => ({ d, s: scoreDrill(d, themes, r) }));
    scored.sort((a, b) => b.s - a.s);
    const best = scored[0]?.d;
    if (best) used.add(best.id);
    return best;
  };

  const ok = DRILLS.filter((d) => eligible(d, input));

  // warm-up
  const warmup = pick(ok.filter((d) => d.cat === "warmup"));

  // skill blocks: 2 for short sessions, 3 for 60+, 4 for 90+
  const nSkill = total >= 90 ? 4 : total >= 60 ? 3 : 2;
  const skills: Drill[] = [];
  const skillPool = ok.filter((d) => SKILL_CATS.has(d.cat));
  const forced = input.include ? DRILL_MAP[input.include] : undefined;
  if (forced && eligible(forced, input) && SKILL_CATS.has(forced.cat)) {
    used.add(forced.id);
    skills.push(forced);
  }
  // make sure every chosen theme is represented once where possible
  for (const th of themes) {
    if (skills.length >= nSkill) break;
    if (skills.some((s) => s.themes.includes(th))) continue;
    const d = pick(skillPool.filter((x) => x.themes.includes(th) && !(x.contact === 3 && skills.some((s) => s.contact === 3))));
    if (d) skills.push(d);
  }
  while (skills.length < nSkill) {
    const d = pick(skillPool.filter((x) => !(x.contact === 3 && skills.some((s) => s.contact === 3))));
    if (!d) break;
    skills.push(d);
  }
  // technique before pressure: low contact/intensity first
  skills.sort((a, b) => a.contact - b.contact || a.intensity - b.intensity);

  // game
  const game = pick(ok.filter((d) => d.cat === "game")) ?? pick(ok.filter((d) => d.cat === "conditioning"));
  const cooldown = DRILL_MAP["cooldown-review"];

  // ---- fit the main blocks exactly into the time available ----
  const mainDrills: Drill[] = [...skills];
  if (game) mainDrills.push(game);
  const mins = mainDrills.map((d) => d.mins);
  if (game) mins[mins.length - 1] = Math.max(game.minMins, Math.min(game.maxMins, gameMins));
  const capFor = (d: Drill) => (hot ? Math.min(d.maxMins, 12) : d.maxMins);
  const fit = () => {
    let sum = mins.reduce((a, b) => a + b, 0);
    let moved = true;
    while (sum !== main && moved) {
      moved = false;
      for (let i = 0; i < mainDrills.length && sum !== main; i++) {
        const d = mainDrills[i];
        if (sum < main && mins[i] < capFor(d)) { mins[i]++; sum++; moved = true; }
        else if (sum > main && mins[i] > d.minMins) { mins[i]--; sum--; moved = true; }
      }
    }
    return main - sum;
  };
  let leftover = fit();
  // not enough drills to fill the time: add more from the pool
  while (leftover >= 5) {
    const extra = pick(skillPool.filter((x) => !(x.contact === 3 && mainDrills.some((s) => s.contact === 3)))) ?? pick(ok.filter((d) => d.cat === "game" || d.cat === "conditioning" || d.cat === "warmup"));
    if (!extra) break;
    mainDrills.splice(game ? mainDrills.length - 1 : mainDrills.length, 0, extra);
    mins.splice(game ? mins.length - 1 : mins.length, 0, extra.minMins);
    leftover = fit();
  }
  // whatever is left goes to (or comes from) the longest block so the session is exactly the length asked for
  if (leftover !== 0 && mins.length) {
    const i = mins.indexOf(Math.max(...mins));
    mins[i] = Math.max(3, mins[i] + leftover);
  }
  void skillMins;

  const blocks: SessionBlock[] = [];
  const add = (d: Drill | undefined, minutes: number, note?: string) => {
    if (!d || minutes <= 0) return;
    blocks.push({ kind: "drill", drillId: d.id, minutes, ...grouping(d, input.squad), note });
  };
  add(warmup, warm);
  mainDrills.forEach((d, i) => add(d, mins[i], d === game ? themeRuleFor(themes, d) : undefined));
  // insert water breaks evenly between blocks (not before the warm-up or after the game)
  let elapsed = 0;
  let placed = 0;
  const withWater: SessionBlock[] = [];
  blocks.forEach((b, i) => {
    withWater.push(b);
    elapsed += b.minutes;
    if (placed < waterCount && elapsed >= waterEvery * (placed + 1) - 4 && i < blocks.length - 1 && i > 0) {
      withWater.push({ kind: "water", minutes: 2 });
      placed++;
    }
  });
  while (placed < waterCount) {
    // put the leftover break where players have gone longest without one, never next to another break
    let best = -1;
    let bestRun = -1;
    let run = 0;
    for (let j = 1; j < withWater.length; j++) {
      const prev = withWater[j - 1];
      run = prev.kind === "water" ? 0 : run + prev.minutes;
      if (prev.kind === "water" || withWater[j].kind === "water") continue;
      if (run > bestRun) {
        bestRun = run;
        best = j;
      }
    }
    withWater.splice(best > 0 ? best : Math.max(1, withWater.length - 1), 0, { kind: "water", minutes: 2 });
    placed++;
  }
  withWater.push({ kind: "drill", drillId: cooldown.id, minutes: cool, groups: 1, groupSize: input.squad });

  const notes = sessionNotes(input, withWater);
  const age = AGE_GROUPS[input.age];
  return {
    title: title ?? `${age} · ${total} min · ${themes.slice(0, 2).map(themeLabel).join(" & ")}`,
    input: { ...input, minutes: total },
    blocks: withWater,
    notes,
    createdAt: new Date().toISOString(),
    source: "builder",
  };
}

function themeRuleFor(themes: Theme[], game: Drill) {
  if (game.cat !== "game") return undefined;
  if (themes.includes("running")) return "Theme rule: every hit must be run — the batters score double for a quick single.";
  if (themes.includes("drives") || themes.includes("defence") || themes.includes("backfoot")) return "Theme rule: bonus runs for every shot played along the ground into a gap.";
  if (themes.includes("pace") || themes.includes("spin")) return "Theme rule: bowlers earn a point for every dot ball and a bonus for hitting the stumps.";
  if (themes.includes("catching")) return "Theme rule: a clean catch is out and earns the fielding side 5 bonus runs.";
  if (themes.includes("groundfielding") || themes.includes("throwing")) return "Theme rule: a direct-hit run-out is out and costs the batting side 5 runs.";
  if (themes.includes("keeping")) return "Theme rule: byes cost the fielding side double.";
  if (themes.includes("communication")) return "Theme rule: no run counts unless the call (\"Yes\", \"No\" or \"Wait\") was loud and clear.";
  return "Theme rule: reward the skill you practised today with double runs.";
}

export function sessionNotes(input: SessionInput, blocks: SessionBlock[]) {
  const notes: string[] = [];
  const drillBlocks = blocks.filter((b) => b.kind === "drill");
  const drills = drillBlocks.map((b) => DRILL_MAP[b.drillId!]).filter(Boolean);
  // pairs and small self-run groups don't need a coach each
  const maxGroups = Math.max(1, ...drillBlocks.filter((b) => (DRILL_MAP[b.drillId!]?.players.ideal ?? 0) >= 5).map((b) => b.groups ?? 1));
  if (maxGroups > input.coaches) {
    notes.push(`Some drills run ${maxGroups} groups but you have ${input.coaches} coach${input.coaches === 1 ? "" : "es"}: pick a senior player to lead each extra group, or rotate groups between stations.`);
  }
  if (drills.some((d) => d.contact >= 2)) {
    notes.push("Hard ball today: helmets with face guards for batters, keepers standing up and close fielders, plus pads, gloves and a box. Keep everyone not batting well out of the hitting zone.");
  }
  if (drills.some((d) => d.themes.includes("pace") && d.contact >= 1)) {
    notes.push("Pace bowlers: count the balls each player bowls, keep spells short, and follow your board's age-group fast-bowling limits.");
  }
  if (input.weather === "wet") notes.push("Damp conditions: dry the ball often, avoid diving on slippery grass and keep fast bowlers off wet run-ups.");
  if (input.weather === "hot") notes.push("Hot weather: water breaks every 18 minutes, hats and sunscreen on, shade for breaks and shorter high-intensity blocks.");
  if (input.weather === "cold") notes.push("Cold weather: a longer warm-up today, no long standing explanations, and build bowlers up gradually.");
  if (input.age <= 2) notes.push("Junior cricket: keep explanations under 30 seconds, everyone bats and bowls, and make it a game wherever you can.");
  return notes;
}

/** alternatives for a block: same category first, then same themes */
export function alternatives(session: Session, index: number): Drill[] {
  const b = session.blocks[index];
  if (!b || b.kind !== "drill" || !b.drillId) return [];
  const cur = DRILL_MAP[b.drillId];
  const used = new Set(session.blocks.map((x) => x.drillId).filter(Boolean) as string[]);
  const ok = DRILLS.filter((d) => eligible(d, session.input) && !used.has(d.id) && d.cat !== "cooldown");
  const sameCat = ok.filter((d) => d.cat === cur.cat);
  const skillish = (c: string) => (SKILL_CATS.has(c) ? "skill" : c);
  const similar = ok.filter((d) => d.cat !== cur.cat && skillish(d.cat) === skillish(cur.cat) && d.themes.some((t) => cur.themes.includes(t) || session.input.themes.includes(t)));
  return [...sameCat, ...similar];
}

export function swapBlock(session: Session, index: number, drillId?: string): Session {
  const alts = alternatives(session, index);
  const pickD = drillId ? DRILL_MAP[drillId] : alts[0];
  if (!pickD) return session;
  const blocks = session.blocks.map((b, i) => {
    if (i !== index) return b;
    const minutes = Math.min(pickD.maxMins, Math.max(pickD.minMins, b.minutes));
    return { ...b, drillId: pickD.id, minutes, ...grouping(pickD, session.input.squad), note: b.note };
  });
  return { ...session, blocks };
}

export function rescale(session: Session, squad: number): Session {
  const input = { ...session.input, squad };
  const blocks = session.blocks.map((b) => (b.kind === "drill" && b.drillId ? { ...b, ...grouping(DRILL_MAP[b.drillId], squad) } : b));
  return { ...session, input, blocks, notes: sessionNotes(input, blocks) };
}

export function totalMinutes(s: Session) {
  return s.blocks.reduce((a, b) => a + b.minutes, 0);
}

/* ---------- share links ---------- */
interface Packed {
  v: 1;
  t: string;
  i: SessionInput;
  b: [string, number, string?][];
}

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((x) => (bin += String.fromCharCode(x)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSession(s: Session): string {
  const p: Packed = { v: 1, t: s.title, i: s.input, b: s.blocks.map((b) => (b.kind === "water" ? ["w", b.minutes] : [b.drillId!, b.minutes, b.note])) };
  return toB64Url(JSON.stringify(p));
}

export function decodeSession(code: string): Session | null {
  try {
    const p = JSON.parse(fromB64Url(code)) as Packed;
    if (p.v !== 1 || !Array.isArray(p.b)) return null;
    const blocks: SessionBlock[] = [];
    for (const [id, minutes, note] of p.b) {
      if (id === "w") blocks.push({ kind: "water", minutes });
      else if (DRILL_MAP[id]) blocks.push({ kind: "drill", drillId: id, minutes, note, ...grouping(DRILL_MAP[id], p.i.squad) });
    }
    return { title: p.t, input: p.i, blocks, notes: sessionNotes(p.i, blocks), createdAt: new Date().toISOString(), source: "shared" };
  } catch {
    return null;
  }
}
