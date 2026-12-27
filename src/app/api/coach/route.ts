import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { cookies } from "next/headers";
import { COOKIE, accessOn, isValid, read } from "@/lib/access";
import { DRILLS, DRILL_MAP } from "@/data/drills";
import { eligible, grouping, sessionNotes } from "@/lib/generator";
import { AGE_GROUPS, CONTACT_LABEL, type ContactLevel, type Kit, type Session, type SessionBlock, type SessionInput } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "claude-opus-5-5";
const DAILY_LIMIT = Number(process.env.COACH_DAILY_LIMIT ?? 5);
const PRO_DAILY_LIMIT = Number(process.env.COACH_PRO_DAILY_LIMIT ?? 25);

const PlanSchema = z.object({
  title: z.string().describe("Short session title, max 60 characters"),
  diagnosis: z.string().describe("Two or three sentences: what is probably going on and the plan to fix it"),
  likelyCauses: z.array(z.string()).describe("2 to 4 likely root causes, each one short sentence"),
  blocks: z
    .array(
      z.object({
        drillId: z.string().describe("An id from the drill catalogue, exactly as written"),
        minutes: z.number().int(),
        coachingFocus: z.string().describe("One sentence: what to watch for in this drill for THIS problem"),
      }),
    )
    .describe("The session in order: a warm-up first, the cool-down last"),
  tips: z.array(z.string()).describe("3 to 5 short, practical coaching tips for this problem"),
  parentMessage: z.string().describe("A friendly 2-sentence message the coach could send to parents about this week's focus"),
});

const InputSchema = z.object({
  problem: z.string().min(8).max(600),
  age: z.number().int().min(0).max(AGE_GROUPS.length - 1),
  squad: z.number().int().min(2).max(60),
  minutes: z.number().int().min(30).max(120),
  contact: z.number().int().min(0).max(3),
  kit: z.array(z.string()).max(10),
});

// best-effort per-instance limiter; swap for a store (e.g. Upstash) if it is ever abused
const hits = new Map<string, { n: number; day: string }>();
function limited(who: string, max: number) {
  const day = new Date().toISOString().slice(0, 10);
  const cur = hits.get(who);
  if (!cur || cur.day !== day) {
    hits.set(who, { n: 1, day });
    return false;
  }
  cur.n++;
  return cur.n > max;
}

const SYSTEM = `You are an experienced cricket coach educator who helps volunteer coaches fix real problems at training.
You build one training session that targets the coach's problem, using ONLY drills from the catalogue you are given (refer to them by id).
Rules:
- Start with a warm-up drill and end with "cooldown-review".
- Order drills from technique (low pressure) to game pressure, finishing with a game before the cool-down where one fits.
- Never use a drill whose ball level is above the coach's maximum, and never go beyond the age range given in the catalogue.
- The block minutes must add up to the session length, minus about 2 minutes per water break (one every 25 minutes; water breaks are added for you, do not list them).
- Keep each drill within its min-max minutes.
- For young pace bowlers, remind the coach to count balls and follow their board's age-group bowling limits. Never quote specific limits.
- Hard-ball drills need helmets with face guards for batters, keepers standing up and close fielders.
- Player welfare first: if the problem involves the head, concussion, injury, or a child's wellbeing, say clearly in the diagnosis that the coach should follow their board's concussion/injury protocol and involve a medical professional, and keep the session to soft balls.
- Write in plain, encouraging British English for a volunteer coach. No jargon without explaining it.`;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "The AI Coach isn't switched on yet.", offline: true }, { status: 503 });
  }
  const access = await read((await cookies()).get(COOKIE)?.value);
  if (accessOn() && !isValid(access)) {
    return Response.json({ error: "Your free week has ended. Get full access on the pricing page to keep using the AI Coach." }, { status: 402 });
  }
  let body: z.infer<typeof InputSchema>;
  try {
    body = InputSchema.parse(await req.json());
  } catch {
    return Response.json({ error: "Please describe the problem in a sentence or two (up to 600 characters)." }, { status: 400 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const max = isValid(access) && access.plan === "pro" ? PRO_DAILY_LIMIT : DAILY_LIMIT;
  if (limited(isValid(access) ? access.email : ip, max)) {
    return Response.json({ error: `You've used today's ${max} AI Coach sessions. Come back tomorrow — or build one yourself with the session builder.` }, { status: 429 });
  }

  const input: SessionInput = {
    age: body.age,
    squad: body.squad,
    minutes: body.minutes,
    themes: [],
    contact: body.contact as ContactLevel,
    kit: body.kit as Kit[],
    coaches: 2,
    seed: Date.now() % 1e9,
  };
  const catalogue = DRILLS.filter((d) => eligible(d, input)).map((d) => ({
    id: d.id,
    name: d.name,
    type: d.cat,
    focus: d.themes,
    contact: CONTACT_LABEL[d.contact],
    minMinutes: d.minMins,
    maxMinutes: d.maxMins,
    summary: d.summary,
  }));

  const client = new Anthropic();
  let parsed: z.infer<typeof PlanSchema> | null = null;
  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { format: betaZodOutputFormat(PlanSchema), effort: "medium" },
      system: [
        { type: "text", text: SYSTEM },
        { type: "text", text: `Drill catalogue (JSON):\n${JSON.stringify(catalogue)}` },
      ],
      messages: [
        {
          role: "user",
          content: `Age group: ${AGE_GROUPS[body.age]}\nPlayers: ${body.squad}\nSession length: ${body.minutes} minutes\nMaximum ball level: ${CONTACT_LABEL[body.contact as ContactLevel]}\nKit: ${body.kit.join(", ") || "none listed"}\n\nThe coach's problem:\n"""${body.problem}"""`,
        },
      ],
    });
    if (response.stop_reason === "refusal") {
      return Response.json({ error: "The AI Coach can't help with that request. Try describing a training problem instead." }, { status: 422 });
    }
    parsed = response.parsed_output ?? null;
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return Response.json({ error: "The AI Coach is busy. Try again in a minute." }, { status: 429 });
    if (err instanceof Anthropic.APIError) {
      console.error("coach api error", err.status, err.message);
      return Response.json({ error: "The AI Coach had a problem. Please try again." }, { status: 502 });
    }
    console.error("coach error", err);
    return Response.json({ error: "The AI Coach had a problem. Please try again." }, { status: 500 });
  }
  if (!parsed) return Response.json({ error: "The AI Coach couldn't build a plan. Try rewording the problem." }, { status: 502 });

  // validate against the catalogue and the coach's limits
  const blocks: SessionBlock[] = [];
  for (const b of parsed.blocks) {
    const d = DRILL_MAP[b.drillId];
    if (!d || !eligible(d, input) || blocks.some((x) => x.drillId === d.id)) continue;
    const minutes = Math.max(d.minMins, Math.min(d.maxMins, Math.round(b.minutes)));
    blocks.push({ kind: "drill", drillId: d.id, minutes, note: b.coachingFocus, ...grouping(d, body.squad) });
  }
  if (!blocks.some((b) => b.drillId === "cooldown-review")) {
    blocks.push({ kind: "drill", drillId: "cooldown-review", minutes: 5, groups: 1, groupSize: body.squad });
  }
  // water breaks roughly every 25 minutes
  const withWater: SessionBlock[] = [];
  let since = 0;
  blocks.forEach((b, i) => {
    withWater.push(b);
    since += b.minutes;
    if (since >= 22 && i < blocks.length - 2) {
      withWater.push({ kind: "water", minutes: 2 });
      since = 0;
    }
  });

  const session: Session = {
    title: parsed.title.slice(0, 80),
    input,
    blocks: withWater,
    notes: sessionNotes(input, withWater),
    createdAt: new Date().toISOString(),
    source: "ai",
  };
  return Response.json({
    session,
    diagnosis: parsed.diagnosis,
    causes: parsed.likelyCauses.slice(0, 4),
    tips: parsed.tips.slice(0, 5),
    parentMessage: parsed.parentMessage,
  });
}
