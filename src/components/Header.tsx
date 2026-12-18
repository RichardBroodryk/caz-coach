"use client";

import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "/build/", label: "Build a session" },
  { href: "/drills/", label: "Drills" },
  { href: "/season/", label: "Season plan" },
  { href: "/squad/", label: "Squad" },
  { href: "/coach/", label: "AI Coach" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container bar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <img className="brand-logo" src="/brand/logo-header.png" alt="CAZ-Coach: cricket training application" width={440} height={159} />
        </Link>
        <button className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
        <nav id="main-nav" className={`nav ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          <Link href="/pricing/" className="cta">
            Founder offer
          </Link>
        </nav>
      </div>
    </header>
  );
}
