import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, read } from "@/lib/access";

export async function GET(req: NextRequest) {
  const link = process.env.POLAR_CHECKOUT_LINK;
  if (!link) return NextResponse.redirect(new URL("/pricing/", req.url));
  const url = new URL(link);
  // Paying with the trial email is what unlocks the app, so fill it in for them.
  const known = await read(req.cookies.get(COOKIE)?.value);
  if (known) url.searchParams.set("customer_email", known.email);
  return NextResponse.redirect(url);
}
