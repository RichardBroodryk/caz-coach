import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, DAY, accessOn, isValid, read, safeNext } from "@/lib/access";
import { lookup, remember } from "@/lib/polar";

/** Re-checks a known coach with Polar, then sends them on: into the app, or to the "trial ended" page. */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const go = (path: string) => NextResponse.redirect(new URL(path, req.url));
  if (!accessOn()) return go(next);
  const start = `/start/?next=${encodeURIComponent(next)}`;
  const known = await read(req.cookies.get(COOKIE)?.value);
  if (!known) return go(start);
  try {
    const access = await lookup(known.email, false);
    return remember(go(isValid(access) ? next : start), access);
  } catch (err) {
    console.error(err);
    // Polar is down: never lock out someone who has paid.
    if (known.plan === "pro") return remember(go(next), { ...known, until: Date.now() + DAY });
    return go(isValid(known) ? next : start);
  }
}
