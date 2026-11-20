"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DareArt, EnvironmentArt, TruthArt } from "@/components/art";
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
  // Honeypot: invisible to people, tempting to bots. The server drops anything that fills it.
  const [website, setWebsite] = useState("");

  const set = <K extends keyof Submission>(key: K, value: Submission[K]) => setForm((f) => ({ ...f, [key]: value }));
  const toggleEnv = (env: Submission["environments"][number]) =>
    set("environments", form.environments.includes(env) ? form.environments.filter((e) => e !== env) : [...form.environments, env]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setState("sending");
    const res = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, website }) }).catch(() => null);
    if (res?.ok) {
      setState("sent");
      setForm(INITIAL);
    } else {
      setState("idle");
      setError((await res?.json().catch(() => null))?.error ?? "You seem to be offline. Try again later.");
    }
  };

  const canSubmit = state !== "sending" && form.content.trim().length >= 10 && form.environments.length > 0;

  return (
    <main className="screen">
      <header className="topbar">
        <Link href="/" className="icon-btn" aria-label="Home">
          <ArrowLeft size={20} strokeWidth={2.6} aria-hidden />
        </Link>
      </header>

      <div className="step-head">
        <p className="eyebrow">Community</p>
        <h1 className="title">
          Submit a <em>question</em>
        </h1>
        <p className="muted">Every question is reviewed before it goes live.</p>
      </div>

      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div key="sent" className="card stack sent-card" role="status" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <span style={{ fontSize: "3.5rem" }} aria-hidden>
              🎉
            </span>
            <strong>Thanks! It&apos;s in the review queue.</strong>
            <p className="muted">Once approved, it joins the wheel for everyone.</p>
            <button className="btn btn--outline btn--block" onClick={() => setState("idle")}>
              Submit another
            </button>
            <Link href="/" className="btn btn--primary btn--block">
              Back home
            </Link>
          </motion.div>
        ) : (
          <motion.form key="form" className="stack" style={{ gap: 24 }} onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="website">Leave this empty</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <fieldset>
              <legend className="section-label">Truth or dare?</legend>
              <div className="type-pick">
                {(["TRUTH", "DARE"] as const).map((t) => (
                  <motion.button
                    type="button"
                    key={t}
                    whileTap={{ scale: 0.94 }}
                    className={`type-card type-card--${t.toLowerCase()}`}
                    aria-pressed={form.type === t}
                    onClick={() => set("type", t)}
                  >
                    <span className="type-art" aria-hidden>
                      {t === "TRUTH" ? <TruthArt size={40} /> : <DareArt size={40} />}
                    </span>
                    {t === "TRUTH" ? "Truth" : "Dare"}
                  </motion.button>
                ))}
              </div>
            </fieldset>

            <div>
              <div className="field-head">
                <label htmlFor="q-content" className="section-label" style={{ margin: 0 }}>
                  Your {form.type === "TRUTH" ? "truth" : "dare"}
                </label>
                <span className="hint" id="q-count" aria-live="polite">
                  {form.content.length}/280
                </span>
              </div>
              <textarea
                id="q-content"
                className="field"
                placeholder={form.type === "TRUTH" ? "What's the most…" : "Do your best impression of…"}
                value={form.content}
                maxLength={280}
                onChange={(e) => set("content", e.target.value)}
                aria-describedby="q-count q-min"
                required
              />
              <p className="hint" id="q-min" style={{ marginTop: 6 }}>
                At least 10 characters. Keep it fun and kind.
              </p>
            </div>

            <fieldset>
              <legend className="section-label">Category</legend>
              <div className="chips">
                {CATEGORIES.map((c) => (
                  <button type="button" key={c} className="chip" aria-pressed={form.category === c} onClick={() => set("category", c)}>
                    {label(c)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="section-label">Difficulty</legend>
              <div className="chips">
                {DIFFICULTIES.map((d) => (
                  <button type="button" key={d} className="chip" aria-pressed={form.difficulty === d} onClick={() => set("difficulty", d)}>
                    {label(d)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="section-label">Works in</legend>
              <div className="chips">
                {ENVIRONMENTS.map((env) => (
                  <button type="button" key={env} className="chip" aria-pressed={form.environments.includes(env)} onClick={() => toggleEnv(env)}>
                    <EnvironmentArt env={env} size={22} />
                    {ENVIRONMENT_META[env].label}
                  </button>
                ))}
              </div>
              {form.environments.length === 0 && (
                <p className="error-text" role="alert" style={{ marginTop: 8, fontSize: "0.9rem" }}>
                  Pick at least one place.
                </p>
              )}
            </fieldset>

            <div className="card rules-card">
              <div className="rule">
                <span className="rule-icon" aria-hidden>
                  🔞
                </span>
                <div className="rule-text">
                  <strong id="mature-label">Mature (18+)</strong>
                  <p className="hint">Only shown when a group turns on mature content.</p>
                </div>
                <button
                  type="button"
                  className="switch"
                  role="switch"
                  aria-checked={form.rating === "MATURE"}
                  aria-labelledby="mature-label"
                  onClick={() => set("rating", form.rating === "MATURE" ? "GENERAL" : "MATURE")}
                />
              </div>
            </div>

            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <div className="step-cta">
              <button className="btn btn--primary btn--block" disabled={!canSubmit}>
                {state === "sending" ? "Sending…" : "Submit for review"}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </main>
  );
}
