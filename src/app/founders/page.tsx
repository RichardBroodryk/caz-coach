import type { Metadata } from "next";
import Link from "next/link";
import { FOUNDERS } from "@/data/founders";

export const metadata: Metadata = {
  title: "Founders' wall — the coaches backing CAZ-Coach",
  description: "The cricket coaches and clubs who backed CAZ-Coach as founder members.",
};

export default function FoundersPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Founders&apos; wall</h1>
          <p>The coaches who backed CAZ-Coach early. Thank you — you decide what gets built next.</p>
        </div>
      </div>
      <div className="container" style={{ padding: "34px 20px 60px" }}>
        {FOUNDERS.length ? (
          <div className="founder-grid">
            {FOUNDERS.map((f, i) => (
              <div key={i} className="founder">
                <strong>{f.name}</strong>
                {f.club && <span>{f.club}</span>}
                {f.country && <span className="small muted">{f.country}</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2 style={{ color: "var(--navy-900)" }}>The wall is waiting for its first name</h2>
            <p>Become a founder and your name and club can be the first one here.</p>
          </div>
        )}
        <div className="center" style={{ marginTop: 28 }}>
          <Link className="btn btn-gold" href="/pricing/">Become a founder — $29</Link>
        </div>
      </div>
    </>
  );
}
