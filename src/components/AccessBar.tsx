"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DAY, HINT } from "@/lib/access";

const APP = ["/build/", "/session/", "/season/", "/squad/"];

/** Trial countdown. Also covers the app if a trial ends while the phone is offline and showing saved pages. */
export default function AccessBar() {
  const path = usePathname();
  const [until, setUntil] = useState<number | null>(null);

  useEffect(() => {
    const hint = document.cookie.split("; ").find((c) => c.startsWith(`${HINT}=`));
    const [plan, ms] = decodeURIComponent(hint?.split("=")[1] ?? "").split(":");
    setUntil(plan === "trial" ? Number(ms) : null);
    // Save the app pages once per visit, so they open at the field with no signal.
    if (hint && Number(ms) > Date.now() && navigator.serviceWorker?.controller && !sessionStorage.getItem("caz-saved")) {
      sessionStorage.setItem("caz-saved", "1");
      APP.forEach((p) => fetch(p).catch(() => {}));
    }
  }, [path]);

  if (until === null) return null;
  const left = Math.ceil((until - Date.now()) / DAY);
  if (left > 0)
    return (
      <div className="trial-bar no-print">
        Free week: {left} {left === 1 ? "day" : "days"} left. <a href="/api/checkout/">Get full access</a>
      </div>
    );
  if (![...APP, "/coach/", "/drills/"].some((p) => path.startsWith(p.slice(0, -1)))) return null;
  return (
    <div className="trial-lock no-print" role="dialog" aria-label="Free week ended">
      <div className="card center">
        <h2>Your free week has ended</h2>
        <p className="muted">Your saved sessions and squad are still on this device.</p>
        <a className="btn btn-gold" href="/api/checkout/">Get full access</a>
        <p className="small" style={{ marginTop: 14 }}><a href="/api/access/refresh/">I&apos;ve already paid</a></p>
      </div>
    </div>
  );
}
