import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, accessOn, isValid, read } from "@/lib/access";

export const config = { matcher: ["/build/:path*", "/season/:path*", "/squad/:path*", "/coach/:path*", "/session/:path*", "/drills/:path*"] };

export async function middleware(req: NextRequest) {
  if (!accessOn()) return NextResponse.next();
  const access = await read(req.cookies.get(COOKIE)?.value);
  if (isValid(access)) return NextResponse.next();

  const { pathname, searchParams } = req.nextUrl;
  // Drill pages (Google finds these) and links a coach shares stay open to new visitors, but close once a trial has ended.
  const openToNew = pathname.startsWith("/drills") || (pathname.startsWith("/session") && searchParams.has("s"));
  if (!access && openToNew) return NextResponse.next();

  const params = new URLSearchParams(searchParams);
  params.delete("_rsc");
  const next = pathname + (params.size ? `?${params}` : "");
  // Someone we know may have paid since, so ask Polar first.
  const url = new URL(access ? "/api/access/refresh/" : "/start/", req.url);
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}
