"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, ChartColumn, Check, Clock, Download, House, Inbox, Library, LogOut, Pencil, Plus, RefreshCw, Search, Trash, X } from "lucide-react";
import { Logo } from "@/components/Brand";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { QuestionEditor, type EditorMode } from "@/components/admin/QuestionEditor";
import type { AdminQuestion } from "@/lib/db/admin";
import { ENVIRONMENT_META, type Submission } from "@/lib/questions/types";

type Tab = "insights" | "library" | "review";
type Stats = {
  installs: { total: number; byPlatform: Record<string, number>; updatedAt: string | null };
  questions: { APPROVED: number; PENDING: number; REJECTED: number; COMMUNITY: number };
};

const PAGE = 40;
const PLATFORM_LABEL: Record<string, string> = { android: "🤖 Android", ios: "🍎 iPhone / iPad", desktop: "💻 Desktop", other: "📱 Other" };

/** Small fetch wrapper: JSON in and out, error message on failure. */
async function call<T>(path: string, init?: RequestInit): Promise<{ data?: T; error?: string; status: number }> {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers }, cache: "no-store" }).catch(() => null);
  if (!res) return { error: "You're offline. Admin needs a connection.", status: 0 };
  const body = await res.json().catch(() => ({}));
  return res.ok ? { data: body as T, status: res.status } : { error: body.error ?? `Request failed (${res.status}).`, status: res.status };
}

function Meta({ q }: { q: AdminQuestion }) {
  return (
    <div className="admin-meta">
      <span className={q.type === "TRUTH" ? "is-truth" : "is-dare"}>{q.type}</span>
      <span>{q.difficulty.toLowerCase()}</span>
      <span>{q.category.toLowerCase()}</span>
      {q.rating === "MATURE" && <span className="is-mature">18+</span>}
      {q.type === "DARE" && <span title={q.environments.map((e) => ENVIRONMENT_META[e].label).join(", ")}>{q.environments.map((e) => ENVIRONMENT_META[e].emoji).join(" ")}</span>}
      {q.dare?.durationSec ? <span>⏱ {q.dare.durationSec}s</span> : null}
      {q.seedId && <span title="Built-in question">built-in</span>}
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="screen admin-screen">
      <header className="game-header">
        <Link href="/" className="icon-btn" aria-label="Home">
          <House size={20} aria-hidden />
        </Link>
        <Logo size="sm" />
        <span />
      </header>
      <section className="card stack" style={{ marginTop: 24 }}>
        {children}
      </section>
    </main>
  );
}

/**
 * The admin panel. The server only renders it with an unlock pass or a live
 * session; the session is a fixed 10 minutes and the panel locks itself at zero.
 */
export function AdminApp({ initialExpiresAt }: { initialExpiresAt: number | null }) {
  const [expiresAt, setExpiresAt] = useState<number | null>(initialExpiresAt);
  const [now, setNow] = useState(() => Date.now());
  const [locked, setLocked] = useState(false);
  const [tab, setTab] = useState<Tab>("insights");
  const [stats, setStats] = useState<Stats | null>(null);
  const [library, setLibrary] = useState<AdminQuestion[] | null>(null);
  const [pending, setPending] = useState<AdminQuestion[] | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "TRUTH" | "DARE">("ALL");
  const [shown, setShown] = useState(PAGE);
  const [editor, setEditor] = useState<{ mode: EditorMode; question: AdminQuestion | null } | null>(null);
  const [toast, setToast] = useState("");

  const signedIn = expiresAt !== null && !locked;
  const secondsLeft = expiresAt ? Math.max(0, Math.round((expiresAt - now) / 1000)) : 0;

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const lock = useCallback(() => {
    setLocked(true);
    setStats(null);
    setLibrary(null);
    setPending(null);
    setEditor(null);
    fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
  }, []);

  // Countdown; at zero the panel locks and the data is cleared from the screen.
  useEffect(() => {
    if (!expiresAt || locked) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= expiresAt) lock();
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt, locked, lock]);

  const load = useCallback(async () => {
    const [s, lib, pen] = await Promise.all([
      call<Stats>("/api/admin/stats"),
      call<{ questions: AdminQuestion[] }>("/api/admin/questions?status=APPROVED"),
      call<{ questions: AdminQuestion[] }>("/api/admin/questions?status=PENDING"),
    ]);
    if ([s, lib, pen].some((r) => r.status === 404 || r.status === 401)) return lock();
    if (s.data) setStats(s.data);
    if (lib.data) setLibrary(lib.data.questions);
    if (pen.data) setPending(pen.data.questions);
    const err = s.error || lib.error || pen.error;
    if (err) flash(err);
  }, [lock]);

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (library ?? []).filter((x) => (typeFilter === "ALL" || x.type === typeFilter) && (!q || x.content.toLowerCase().includes(q)));
  }, [library, query, typeFilter]);

  const afterLogin = async () => {
    const { data } = await call<{ signedIn: boolean; expiresAt: number | null }>("/api/admin/session");
    if (data?.expiresAt) {
      setNow(Date.now());
      setExpiresAt(data.expiresAt);
    }
  };

  const saveQuestion = async (draft: Submission, status?: "APPROVED"): Promise<string | null> => {
    if (!editor) return null;
    const { mode, question } = editor;
    const res =
      mode === "create"
        ? await call("/api/admin/questions", { method: "POST", body: JSON.stringify(draft) })
        : await call(`/api/admin/questions/${question!.id}`, { method: "PATCH", body: JSON.stringify({ ...draft, ...(status ? { status } : {}) }) });
    if (res.status === 404 && !res.error?.includes("Question")) {
      lock();
      return "Your session ended.";
    }
    if (res.error) return res.error;
    flash(mode === "create" ? "Added to the live library." : status === "APPROVED" ? "Approved and live." : "Saved.");
    load();
    return null;
  };

  const setStatus = async (q: AdminQuestion, status: "APPROVED" | "REJECTED") => {
    const res = await call(`/api/admin/questions/${q.id}`, { method: "PATCH", body: JSON.stringify({ ...q, status }) });
    if (res.error) return flash(res.error);
    flash(status === "APPROVED" ? "Approved and live." : "Rejected.");
    load();
  };

  const remove = async (q: AdminQuestion) => {
    if (!window.confirm(`Delete this question for good?\n\n“${q.content.slice(0, 120)}”`)) return;
    const res = await call(`/api/admin/questions/${q.id}`, { method: "DELETE" });
    if (res.error) return flash(res.error);
    flash("Deleted.");
    load();
  };

  if (locked) {
    return (
      <Shell>
        <h1 className="title" style={{ textAlign: "center" }}>
          Session <em>ended</em>
        </h1>
        <p className="muted" style={{ textAlign: "center" }}>
          Admin sessions last 10 minutes. Unlock again from the home screen to continue.
        </p>
        <Link href="/" className="btn btn--primary btn--block">
          <House size={18} aria-hidden /> Back to home
        </Link>
      </Shell>
    );
  }

  if (!signedIn) {
    return (
      <Shell>
        <h1 className="title" style={{ textAlign: "center" }}>
          Admin <em>Panel</em>
        </h1>
        <AdminLogin onSuccess={afterLogin} />
      </Shell>
    );
  }

  return (
    <main className="screen admin-screen">
      <header className="admin-head">
        <Link href="/" className="icon-btn" aria-label="Home">
          <House size={20} aria-hidden />
        </Link>
        <h1 className="title" style={{ fontSize: "1.6rem", flex: 1 }}>
          Admin <em>Panel</em>
        </h1>
        <span className={`pill admin-timer ${secondsLeft <= 60 ? "is-ending" : ""}`} role="timer" aria-label={`Session ends in ${Math.ceil(secondsLeft / 60)} minutes`}>
          <Clock size={14} aria-hidden /> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
        </span>
        <button className="icon-btn" onClick={load} aria-label="Refresh">
          <RefreshCw size={18} aria-hidden />
        </button>
        <button className="icon-btn" onClick={lock} aria-label="Sign out">
          <LogOut size={18} aria-hidden />
        </button>
      </header>

      <div className="seg" role="tablist" aria-label="Admin sections">
        <button role="tab" aria-selected={tab === "insights"} className="seg-btn" onClick={() => setTab("insights")}>
          <ChartColumn size={16} aria-hidden /> Insights
        </button>
        <button role="tab" aria-selected={tab === "library"} className="seg-btn" onClick={() => setTab("library")}>
          <Library size={16} aria-hidden /> Questions
        </button>
        <button role="tab" aria-selected={tab === "review"} className="seg-btn" onClick={() => setTab("review")}>
          <Inbox size={16} aria-hidden /> Review
          {!!pending?.length && <span className="admin-badge">{pending.length}</span>}
        </button>
      </div>

      {tab === "insights" && (
        <section className="stack" role="tabpanel" aria-label="Insights">
          <div className="card admin-hero">
            <Download size={22} aria-hidden />
            <span className="admin-hero-label">App installs</span>
            <strong className="admin-hero-num">{stats?.installs.total ?? "…"}</strong>
            <div className="chips" style={{ justifyContent: "center" }}>
              {Object.entries(stats?.installs.byPlatform ?? {}).map(([p, n]) => (
                <span key={p} className="pill">
                  {PLATFORM_LABEL[p] ?? p} · {n}
                </span>
              ))}
            </div>
            <p className="hint">Counted once per device: on install (Android, desktop) or first home-screen launch (iPhone).</p>
          </div>
          <div className="admin-stats">
            {[
              ["Live questions", stats?.questions.APPROVED, "🎯"],
              ["Waiting for review", stats?.questions.PENDING, "📥"],
              ["Rejected", stats?.questions.REJECTED, "🚫"],
              ["Community submissions", stats?.questions.COMMUNITY, "✍️"],
            ].map(([label, n, icon]) => (
              <div key={label as string} className="card admin-stat">
                <span aria-hidden>{icon}</span>
                <strong>{n ?? "…"}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "library" && (
        <section className="stack" role="tabpanel" aria-label="Questions">
          <div className="row">
            <div className="admin-search">
              <Search size={16} aria-hidden />
              <input
                className="field"
                placeholder={`Search ${library?.length ?? ""} questions…`}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShown(PAGE);
                }}
                aria-label="Search questions"
              />
            </div>
            <button className="btn btn--yellow" style={{ minHeight: 48 }} onClick={() => setEditor({ mode: "create", question: null })}>
              <Plus size={18} aria-hidden /> Add
            </button>
          </div>
          <div className="chips">
            {(["ALL", "TRUTH", "DARE"] as const).map((t) => (
              <button key={t} className="chip" aria-pressed={typeFilter === t} onClick={() => setTypeFilter(t)}>
                {t === "ALL" ? "All" : t === "TRUTH" ? "Truths" : "Dares"}
              </button>
            ))}
            <span className="hint" style={{ alignSelf: "center" }}>
              {filtered.length} shown
            </span>
          </div>
          <ul className="admin-list">
            {filtered.slice(0, shown).map((q) => (
              <li key={q.id} className="card admin-row">
                <p className="admin-q">{q.content}</p>
                <Meta q={q} />
                <div className="admin-actions">
                  <button className="btn btn--outline" onClick={() => setEditor({ mode: "edit", question: q })}>
                    <Pencil size={16} aria-hidden /> Edit
                  </button>
                  <button className="btn btn--outline btn--danger-outline" onClick={() => remove(q)}>
                    <Trash size={16} aria-hidden /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {filtered.length > shown && (
            <button className="btn btn--outline btn--block" onClick={() => setShown((s) => s + PAGE)}>
              Show more ({filtered.length - shown} left)
            </button>
          )}
          <p className="hint">Built-in questions come back if the seed script is run again; imported and community ones don&apos;t.</p>
        </section>
      )}

      {tab === "review" && (
        <section className="stack" role="tabpanel" aria-label="Review">
          <div className="row">
            <p className="muted" style={{ flex: 1 }}>
              {pending?.length ? `${pending.length} waiting. Approved questions go live straight away.` : "Nothing waiting for review. 🎉"}
            </p>
            <button className="btn btn--yellow" style={{ minHeight: 48 }} onClick={() => setEditor({ mode: "create", question: null })}>
              <Plus size={18} aria-hidden /> Add
            </button>
          </div>
          <ul className="admin-list">
            {(pending ?? []).map((q) => (
              <li key={q.id} className="card admin-row">
                <p className="admin-q">{q.content}</p>
                <Meta q={q} />
                <small className="hint">Submitted {new Date(q.createdAt).toLocaleString()}</small>
                <div className="admin-actions">
                  <button className="btn btn--done" onClick={() => setStatus(q, "APPROVED")}>
                    <Check size={16} aria-hidden /> Approve
                  </button>
                  <button className="btn btn--outline" onClick={() => setEditor({ mode: "review", question: q })}>
                    <Pencil size={16} aria-hidden /> Edit
                  </button>
                  <button className="btn btn--outline" onClick={() => setStatus(q, "REJECTED")}>
                    <X size={16} aria-hidden /> Reject
                  </button>
                  <button className="btn btn--outline btn--danger-outline" onClick={() => remove(q)} aria-label="Delete">
                    <Trash size={16} aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <QuestionEditor open={!!editor} mode={editor?.mode ?? "create"} question={editor?.question ?? null} onClose={() => setEditor(null)} onSave={saveQuestion} />

      {toast && (
        <div className="toast row" role="status">
          <BadgeCheck size={18} aria-hidden /> <span>{toast}</span>
        </div>
      )}
    </main>
  );
}
