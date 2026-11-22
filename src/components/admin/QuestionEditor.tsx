"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { AdminQuestion } from "@/lib/db/admin";
import { CATEGORIES, DIFFICULTIES, ENVIRONMENTS, ENVIRONMENT_META, type Environment, type Submission } from "@/lib/questions/types";

export type EditorMode = "create" | "edit" | "review";

const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ");

const BLANK: Submission = { content: "", type: "TRUTH", category: "FUNNY", difficulty: "EASY", environments: ["GENERAL"], rating: "GENERAL", language: "en" };

/** Everything the API accepts, taken from a stored question so fields the form doesn't show survive an edit. */
function toDraft(q: AdminQuestion | null): Submission {
  if (!q) return BLANK;
  return {
    content: q.content,
    type: q.type,
    category: q.category,
    difficulty: q.difficulty,
    environments: q.environments,
    rating: q.rating,
    language: (q.language as Submission["language"]) ?? "en",
    tags: q.tags,
    target: q.target,
    minPlayers: q.minPlayers,
    dare: q.dare,
  };
}

/**
 * Bottom-sheet form for adding, editing or reviewing a question. `onSave` gets the
 * draft plus, in review mode, the status to move it to.
 */
export function QuestionEditor({
  open,
  mode,
  question,
  onClose,
  onSave,
}: {
  open: boolean;
  mode: EditorMode;
  question: AdminQuestion | null;
  onClose: () => void;
  onSave: (draft: Submission, status?: "APPROVED") => Promise<string | null>;
}) {
  const [draft, setDraft] = useState<Submission>(BLANK);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(toDraft(question));
      setError("");
    }
  }, [open, question]);

  const set = <K extends keyof Submission>(k: K, v: Submission[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const toggleEnv = (env: Environment) =>
    set("environments", draft.environments.includes(env) ? draft.environments.filter((e) => e !== env) : [...draft.environments, env]);
  const timer = draft.dare?.durationSec ?? null;

  const save = async (status?: "APPROVED") => {
    setBusy(true);
    const err = await onSave(draft, status);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  const title = mode === "create" ? "Add question" : mode === "review" ? "Review question" : "Edit question";

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="sheet admin-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
          >
            <div className="sheet-head">
              <h2 className="title" style={{ fontSize: "1.4rem" }}>
                {title}
              </h2>
              <button className="icon-btn" onClick={onClose} aria-label="Close">
                <X size={20} aria-hidden />
              </button>
            </div>

            <div className="sheet-body stack">
              <div className="seg" role="radiogroup" aria-label="Type" style={{ gridTemplateColumns: "1fr 1fr" }}>
                {(["TRUTH", "DARE"] as const).map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={draft.type === t} className="seg-btn" onClick={() => set("type", t)}>
                    {t === "TRUTH" ? "🤫 Truth" : "🔥 Dare"}
                  </button>
                ))}
              </div>

              <label className="admin-label" htmlFor="q-content">
                Question <span className="hint">{draft.content.length}/280</span>
              </label>
              <textarea id="q-content" className="field" value={draft.content} maxLength={280} rows={4} onChange={(e) => set("content", e.target.value)} />

              <span className="admin-label">Category</span>
              <div className="chips">
                {CATEGORIES.map((c) => (
                  <button key={c} type="button" className="chip" aria-pressed={draft.category === c} onClick={() => set("category", c)}>
                    {label(c)}
                  </button>
                ))}
              </div>

              <span className="admin-label">Difficulty</span>
              <div className="chips">
                {DIFFICULTIES.map((d) => (
                  <button key={d} type="button" className="chip" aria-pressed={draft.difficulty === d} onClick={() => set("difficulty", d)}>
                    {label(d)}
                  </button>
                ))}
                <button type="button" className="chip" aria-pressed={draft.rating === "MATURE"} onClick={() => set("rating", draft.rating === "MATURE" ? "GENERAL" : "MATURE")}>
                  🔞 Mature
                </button>
              </div>

              <span className="admin-label">Places {draft.type === "TRUTH" && <span className="hint">(truths show everywhere)</span>}</span>
              <div className="chips">
                {ENVIRONMENTS.map((env) => (
                  <button key={env} type="button" className="chip" aria-pressed={draft.environments.includes(env)} onClick={() => toggleEnv(env)}>
                    {ENVIRONMENT_META[env].emoji} {ENVIRONMENT_META[env].label}
                  </button>
                ))}
              </div>

              {draft.type === "DARE" && (
                <>
                  <label className="admin-label" htmlFor="q-timer">
                    Timer <span className="hint">seconds, leave empty for none</span>
                  </label>
                  <input
                    id="q-timer"
                    className="field"
                    type="number"
                    min={5}
                    max={600}
                    value={timer ?? ""}
                    onChange={(e) => {
                      const v = e.target.value === "" ? null : Math.round(Number(e.target.value));
                      set("dare", { physical: false, loud: false, needsPhone: false, needsProps: false, ...draft.dare, durationSec: v });
                    }}
                  />
                </>
              )}

              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="sheet-foot row">
              <button className="btn btn--outline" style={{ flex: 1 }} onClick={onClose} disabled={busy}>
                Cancel
              </button>
              {mode === "review" ? (
                <button className="btn btn--done" style={{ flex: 1.6 }} onClick={() => save("APPROVED")} disabled={busy}>
                  {busy ? "Saving…" : "Save & approve"}
                </button>
              ) : (
                <button className="btn btn--done" style={{ flex: 1.6 }} onClick={() => save()} disabled={busy}>
                  {busy ? "Saving…" : mode === "create" ? "Add to library" : "Save changes"}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
