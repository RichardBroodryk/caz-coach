import { NextResponse } from "next/server";
import { z } from "zod";
import { accessOn, isValid } from "@/lib/access";
import { lookup, remember } from "@/lib/polar";

const Input = z.object({ email: z.string().trim().toLowerCase().max(200).pipe(z.email()) });

// best-effort per-instance limiter; generous because a whole school can share one address
const hits = new Map<string, { n: number; hour: number }>();
function limited(ip: string) {
  const hour = Math.floor(Date.now() / 3_600_000);
  const cur = hits.get(ip);
  if (!cur || cur.hour !== hour) {
    hits.set(ip, { n: 1, hour });
    return false;
  }
  return ++cur.n > 30;
}

export async function POST(req: Request) {
  if (!accessOn()) return NextResponse.json({ error: "Sign-up isn't switched on yet." }, { status: 503 });
  const input = Input.safeParse(await req.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"))
    return NextResponse.json({ error: "Too many tries. Please wait an hour and try again." }, { status: 429 });
  try {
    const access = await lookup(input.data.email, true);
    return remember(NextResponse.json({ ok: isValid(access) }), access);
  } catch (err) {
    // Polar checks that the email's domain can receive mail
    if (err instanceof Error && err.message.endsWith(": 422"))
      return NextResponse.json({ error: "That email address doesn't look right. Please check it and try again." }, { status: 400 });
    console.error(err);
    return NextResponse.json({ error: "We couldn't check your access just now. Please try again in a minute." }, { status: 502 });
  }
}
