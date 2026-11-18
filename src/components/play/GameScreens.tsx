"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Face } from "@/components/Brand";
import type { Player, Round } from "@/lib/game/engine";
import type { Question, QuestionType } from "@/lib/questions/types";

const buzz = (ms: number | number[]) => {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(ms);
};

/** Confetti burst from the centre of the scope; used by the reveal and on Done. */
function Confetti({ count = 36 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("i", ref.current).forEach((el) => {
        const a = Math.random() * Math.PI * 2;
        const d = 120 + Math.random() * 160;
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 },
          {
            x: Math.cos(a) * d,
            y: Math.sin(a) * d + 80,
            scale: 1,
            rotate: gsap.utils.random(-360, 360),
            opacity: 0,
            duration: gsap.utils.random(1, 1.6),
            ease: "power3.out",
          },
        );
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} aria-hidden style={{ position: "absolute", top: "35%", left: "50%", pointerEvents: "none", zIndex: 5 }}>
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            position: "absolute",
            width: i % 3 ? 8 : 12,
            height: i % 3 ? 12 : 6,
            borderRadius: i % 4 === 0 ? "50%" : 2,
            background: ["#ffd93d", "#ff4f8b", "#8b5cf6", "#3b9cff", "#34d399"][i % 5],
          }}
        />
      ))}
    </div>
  );
}

export function RevealScreen({ player, onNext }: { player: Player; onNext: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      buzz([30, 40, 60]);
      const tl = gsap.timeline();
      tl.from(".reveal-title", { y: -30, opacity: 0, duration: 0.5, ease: "back.out(2)" })
        .from(".reveal-face", { scale: 0, rotate: -30, duration: 0.8, ease: "elastic.out(1, 0.55)" }, 0.15)
        .from(".reveal-crown", { y: -60, opacity: 0, rotate: -40, duration: 0.6, ease: "bounce.out" }, 0.6)
        .from(".ribbon", { scaleX: 0, duration: 0.5, ease: "back.out(2)" }, 0.55)
        .from(".reveal-turn", { opacity: 0, y: 14, duration: 0.4 }, 0.9)
        .from(".reveal-cta", { y: 40, opacity: 0, duration: 0.5, ease: "back.out(1.8)" }, 1);
      gsap.to(".reveal-crown", { rotate: 8, y: -4, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.3 });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="stack screen--center" style={{ flex: 1, gap: 28, position: "relative" }}>
      <Confetti />
      <h2 className="title reveal-title" style={{ fontSize: "2.2rem", lineHeight: 1.05 }}>
        The Wheel
        <br />
        Has Spoken! 🎉
      </h2>
      <div className="stack" style={{ alignItems: "center", gap: 0 }}>
        <div className="reveal-face" style={{ "--pc": player.color } as CSSProperties}>
          {player.face ?? player.name[0]?.toUpperCase()}
          <span className="reveal-crown" aria-hidden>
            👑
          </span>
        </div>
        <div className="ribbon">{player.name}</div>
      </div>
      <p className="reveal-turn" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
        It&apos;s your turn!
      </p>
      <button className="btn btn--primary btn--block reveal-cta" onClick={onNext}>
        Choose Now →
      </button>
    </div>
  );
}

export function ChooseScreen({ player, onChoose }: { player: Player; onChoose: (t: QuestionType) => void }) {
  return (
    <div className="stack screen--center" style={{ flex: 1, gap: 36 }}>
      <motion.h2
        className="title"
        style={{ fontSize: "2.1rem", lineHeight: 1.1 }}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
      >
        <span style={{ color: player.color }}>{player.name}</span>,
        <br />
        what will it be?
      </motion.h2>

      <div className="td-cards">
        <motion.button
          className="td-card td-card--truth"
          initial={{ x: -160, rotate: -30, opacity: 0 }}
          animate={{ x: 0, rotate: -5, opacity: 1 }}
          transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
          whileHover={{ y: -10, rotate: -2 }}
          whileTap={{ scale: 0.92, rotate: 0 }}
          onClick={() => {
            buzz(20);
            onChoose("TRUTH");
          }}
        >
          <span className="td-icon">?</span>
          <span className="td-word">TRUTH</span>
          <small>Tell us something real!</small>
        </motion.button>
        <motion.button
          className="td-card td-card--dare"
          initial={{ x: 160, rotate: 30, opacity: 0 }}
          animate={{ x: 0, rotate: 5, y: 14, opacity: 1 }}
          transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.2 }}
          whileHover={{ y: 4, rotate: 2 }}
          whileTap={{ scale: 0.92, rotate: 0 }}
          onClick={() => {
            buzz(20);
            onChoose("DARE");
          }}
        >
          <span className="td-icon">⚡</span>
          <span className="td-word">DARE</span>
          <small>Take on a challenge!</small>
        </motion.button>
      </div>
    </div>
  );
}

function Timer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, (endAt.current - Date.now()) / 1000);
      setLeft(remaining);
      if (remaining <= 0) {
        setRunning(false);
        buzz([200, 100, 200]);
      }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const r = 56;
  const circ = 2 * Math.PI * r;
  const shown = Math.ceil(left);
  const urgent = running && left <= 5;

  return (
    <div className="timer">
      <motion.button whileTap={{ scale: 0.85 }} className="icon-btn" onClick={() => setRunning((v) => !v)} disabled={left <= 0} aria-label={running ? "Pause timer" : "Start timer"}>
        {running ? "⏸" : "▶"}
      </motion.button>
      <motion.div className="timer-ring" animate={urgent ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={urgent ? { repeat: Infinity, duration: 0.5 } : {}}>
        <svg viewBox="0 0 132 132">
          <defs>
            <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffd93d" />
              <stop offset="100%" stopColor="#ff4f8b" />
            </linearGradient>
          </defs>
          <circle cx="66" cy="66" r={r} fill="#1b0b3a" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
          <circle
            cx="66"
            cy="66"
            r={r}
            fill="none"
            stroke="url(#tg)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - left / seconds)}
            style={{ transition: "stroke-dashoffset 0.1s linear" }}
          />
        </svg>
        <span className="t-value" style={{ color: left <= 0 ? "var(--mint)" : urgent ? "var(--coral)" : undefined }}>
          {left <= 0 ? "Time!" : `${String(Math.floor(shown / 60)).padStart(2, "0")}:${String(shown % 60).padStart(2, "0")}`}
        </span>
      </motion.div>
      <motion.button
        whileTap={{ scale: 0.85, rotate: -180 }}
        className="icon-btn"
        onClick={() => {
          setRunning(false);
          setLeft(seconds);
        }}
        aria-label="Reset timer"
      >
        ↺
      </motion.button>
    </div>
  );
}

const LEVEL: Record<Question["difficulty"], string> = { EASY: "😇 Easy", MEDIUM: "📶 Medium", EXTREME: "🔥 Extreme" };

export function QuestionScreen({
  player,
  question,
  onDone,
  onSkip,
  onAnother,
}: {
  player: Player;
  question: Question;
  onDone: () => void;
  onSkip: () => void;
  onAnother: () => void;
}) {
  const isTruth = question.type === "TRUTH";
  const words = question.content.split(" ");
  const accent = isTruth ? "#3b82f6" : "#f43f5e";
  const duration = question.dare?.durationSec ?? null;

  return (
    <div className="stack" style={{ flex: 1, gap: 22, perspective: 1200 }}>
      <p className="muted" style={{ textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Face player={player} size={28} />
        <span>
          <strong style={{ color: "var(--text)" }}>{player.name}</strong>&apos;s {isTruth ? "truth" : "dare"}
        </span>
      </p>

      <motion.div
        key={question.id}
        className="q-card"
        style={{ "--accent": accent } as CSSProperties}
        initial={{ rotateY: -100, rotateZ: -6, scale: 0.7, opacity: 0 }}
        animate={{ rotateY: 0, rotateZ: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 150, damping: 17 }}
      >
        <motion.span className="q-type" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, type: "spring", stiffness: 400 }}>
          {isTruth ? "TRUTH" : "DARE"}
        </motion.span>
        <span className="q-level">{LEVEL[question.difficulty]}</span>
        <span className="q-blob" />
        <p className="q-text">
          {words.map((w, i) => (
            <motion.span
              key={`${question.id}-${i}`}
              style={{ display: "inline-block", marginRight: "0.25em" }}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.35 + i * 0.04, duration: 0.3 }}
            >
              {w}
            </motion.span>
          ))}
        </p>
        {question.dare && (question.dare.needsPhone || question.dare.loud || question.dare.physical) && (
          <div className="q-meta">
            {question.dare.physical && <span>🏃 Physical</span>}
            {question.dare.loud && <span>📣 Loud</span>}
            {question.dare.needsPhone && <span>📱 Phone</span>}
          </div>
        )}
      </motion.div>

      {duration && <Timer key={question.id} seconds={duration} />}

      <div className="spacer" />
      <div className="stack">
        <motion.button whileTap={{ scale: 0.95 }} className="btn btn--done btn--block" onClick={() => { buzz(40); onDone(); }}>
          ✓ Done
        </motion.button>
        <div className="row">
          <button className="btn btn--outline" style={{ flex: 1 }} onClick={onSkip}>
            ⤼ Skip turn
          </button>
          <button className="btn btn--outline" style={{ flex: 1 }} onClick={onAnother}>
            ⇄ Another
          </button>
        </div>
      </div>
    </div>
  );
}

export function RecapScreen({
  players,
  rounds,
  lastPlayerId,
  onNext,
}: {
  players: Player[];
  rounds: Round[];
  lastPlayerId?: string;
  onNext: () => void;
}) {
  const done = rounds.filter((r) => r.outcome === "DONE");
  const played = new Set(done.map((r) => r.playerId));
  const last = rounds.at(-1);
  const stats = [
    ["🏆", done.length, "Rounds"],
    ["🔥", done.filter((r) => r.type === "DARE").length, "Dares"],
    ["✨", done.filter((r) => r.type === "TRUTH").length, "Truths"],
  ] as const;

  return (
    <div className="stack" style={{ flex: 1, gap: 18, position: "relative" }}>
      {last?.outcome === "DONE" && <Confetti count={28} />}
      <div className="stack" style={{ alignItems: "center", gap: 8 }}>
        <h2 className="title">Round Recap 🎯</h2>
        <span className="pill">Round {done.length} of ∞</span>
      </div>

      <ul className="stack" style={{ listStyle: "none", padding: 0, margin: 0, gap: 10 }}>
        {players.map((p, i) => {
          const current = p.id === lastPlayerId;
          return (
            <motion.li
              key={p.id}
              className={`recap-row ${current ? "recap-row--current" : ""}`}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 300, damping: 24 }}
            >
              <Face player={p} size={40} />
              <strong>{p.name}</strong>
              {current && last && (
                <span className="pill" style={{ padding: "3px 10px", fontSize: "0.75rem" }}>
                  {last.outcome === "DONE" ? (last.type === "DARE" ? "🔥 Dared" : "✨ Truthed") : "⤼ Skipped"}
                </span>
              )}
              <span className={`tick ${played.has(p.id) ? "tick--done" : ""}`}>{played.has(p.id) ? "✓" : ""}</span>
            </motion.li>
          );
        })}
      </ul>

      <div className="stat-grid">
        {stats.map(([icon, n, label], i) => (
          <motion.div key={label} className="stat" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 + i * 0.08, type: "spring", stiffness: 400, damping: 18 }}>
            <span style={{ fontSize: "1.5rem" }}>{icon}</span>
            <b>{n}</b>
            <small>{label}</small>
          </motion.div>
        ))}
      </div>

      <div className="spacer" />
      <button className="btn btn--primary btn--block" onClick={onNext}>
        Next Spin →
      </button>
    </div>
  );
}
