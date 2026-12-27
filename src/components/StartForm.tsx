"use client";

import { useState } from "react";

export default function StartForm({ next, button }: { next: string; button: string }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/access/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await res.json();
      if (j.ok) {
        window.location.assign(next);
        return;
      }
      setMsg(j.error ?? "The free week for this email has ended, and we can't find a payment for it. If you paid with another email, enter that one.");
    } catch {
      setMsg("No connection. Please try again when you're online.");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="email">Your email</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="coach@school.com" />
      </div>
      <button className="btn btn-gold" disabled={busy}>{busy ? "One moment…" : button}</button>
      {msg && <p className="notice" role="alert" style={{ marginTop: 14 }}>{msg}</p>}
    </form>
  );
}
