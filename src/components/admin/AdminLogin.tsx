"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";

/** Password form shared by the home-screen secret entrance and the /admin page. */
export function AdminLogin({ onSuccess, autoFocus = true }: { onSuccess: () => void; autoFocus?: boolean }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setPassword("");
      onSuccess();
      return;
    }
    setError(res ? ((await res.json().catch(() => null))?.error ?? "Sign-in failed.") : "You're offline. Admin needs a connection.");
  };

  return (
    <form className="stack admin-login" onSubmit={submit}>
      <label htmlFor="admin-password" className="admin-label">
        <LockKeyhole size={16} aria-hidden /> Admin password
      </label>
      <input
        id="admin-password"
        className="field"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus={autoFocus}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "admin-login-error" : undefined}
      />
      {error && (
        <p id="admin-login-error" className="error-text" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn--primary btn--block" disabled={!password || busy}>
        {busy ? "Checking…" : "Unlock admin"}
      </button>
    </form>
  );
}
