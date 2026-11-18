"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES, DIFFICULTIES, ENVIRONMENTS, ENVIRONMENT_META, type Submission } from "@/lib/questions/types";

const INITIAL: Submission = {
  content: "",
  type: "TRUTH",
  category: "FUNNY",
  difficulty: "EASY",
  environments: ["GENERAL"],
  rating: "GENERAL",
  language: "en",
};

const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ");

export default function ContributePage() {
  const [form, setForm] = useState<Submission>(INITIAL);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const set = <K extends keyof Submission>(key: K, value: Submission[K]) => setForm((f) => ({ ...f, [key]: value }));
  const toggleEnv = (env: Submission["environments"][number]) =>
    set("environments", form.environments.includes(env) ? form.environments.filter((e) => e !== env) : [...form.environments, env]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setState("sending");
    const res = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
    if (res?.ok) {
      setState("sent");
      setForm(INITIAL);
    } else {
      setState("idle");
      setError((await res?.json().catch(() => null))?.error ?? "You seem to be offline. Try again later.");
    }
  };

  return (
    <main className="screen">
      <header className="topbar">
        <Link href="/" className="btn btn--ghost btn--icon" aria-label="Home">
          ←
        </Link>
      </header>

      <div className="stack">
        <p className="eyebrow">Community</p>
        <h1 className="title">Submit a question</h1>
        <p className="muted">Every question is reviewed before it goes live.</p>
      </div>

      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div key="sent" className="card stack screen--center" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ padding: 32 }}>
            <span style={{ fontSize: "3rem" }}>🎉</span>
            <strong>Thanks! It&apos;s in the review queue.</strong>
            <button className="btn btn--ghost" onClick={() => setState("idle")}>
              Submit another
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" className="stack" style={{ gap: 20 }} onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="choice-grid">
              {(["TRUTH", "DARE"] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  className="chip"
                  aria-pressed={form.type === t}
                  style={{ minHeight: 52 }}
                  onClick={() => set("type", t)}
                >
                  {t === "TRUTH" ? "🤫 Truth" : "🔥 Dare"}
                </button>
              ))}
            </div>

            <textarea
              className="field"
              placeholder={form.type === "TRUTH" ? "What's the most…" : "Do your best impression of…"}
              value={form.content}
              maxLength={280}
              onChange={(e) => set("content", e.target.value)}
              required
            />

            <div className="stack">
              <strong>Category</strong>
              <div className="chips">
                {CATEGORIES.map((c) => (
                  <button type="button" key={c} className="chip" aria-pressed={form.category === c} onClick={() => set("category", c)}>
                    {label(c)}
                  </button>
                ))}
              </div>
            </div>

            <div className="stack">
              <strong>Difficulty</strong>
              <div className="chips">
                {DIFFICULTIES.map((d) => (
                  <button type="button" key={d} className="chip" aria-pressed={form.difficulty === d} onClick={() => set("difficulty", d)}>
                    {label(d)}
                  </button>
                ))}
              </div>
            </div>

            <div className="stack">
              <strong>Works in</strong>
              <div className="chips">
                {ENVIRONMENTS.map((env) => (
                  <button type="button" key={env} className="chip" aria-pressed={form.environments.includes(env)} onClick={() => toggleEnv(env)}>
                    {ENVIRONMENT_META[env].emoji} {ENVIRONMENT_META[env].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="switch-row card">
              <strong>Mature (18+)</strong>
              <button
                type="button"
                className="switch"
                role="switch"
                aria-checked={form.rating === "MATURE"}
                aria-label="Mature content"
                onClick={() => set("rating", form.rating === "MATURE" ? "GENERAL" : "MATURE")}
              />
            </div>

            {error && <p style={{ color: "var(--coral)", margin: 0 }}>{error}</p>}
            <button className="btn btn--primary btn--block" disabled={state === "sending" || form.content.trim().length < 10 || form.environments.length === 0}>
              {state === "sending" ? "Sending…" : "Submit for review"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </main>
  );
}
