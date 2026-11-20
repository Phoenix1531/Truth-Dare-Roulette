"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { Flag, House, RotateCcw } from "lucide-react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Face } from "@/components/Brand";
import { DareArt, TruthArt } from "@/components/art";
import type { Player, Round } from "@/lib/game/engine";
import type { Question, QuestionType } from "@/lib/questions/types";
import { sfx } from "@/lib/sfx";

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

/** One screen for the landing moment and the choice: who got picked, then Truth or Dare. */
export function TurnScreen({ player, onChoose }: { player: Player; onChoose: (t: QuestionType) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      buzz([30, 40, 60]);
      const tl = gsap.timeline();
      tl.from(".reveal-title", { y: -30, duration: 0.5, ease: "back.out(2)" })
        .from(".reveal-face", { scale: 0, rotate: -30, duration: 0.8, ease: "elastic.out(1, 0.55)" }, 0.1)
        .from(".ribbon", { scaleX: 0, duration: 0.5, ease: "back.out(2)" }, 0.45);
    },
    { scope: ref },
  );

  const choose = (t: QuestionType) => {
    buzz(20);
    sfx.pick();
    onChoose(t);
  };

  return (
    <div ref={ref} className="stack turn" style={{ flex: 1, position: "relative" }}>
      <Confetti />
      <p className="reveal-title eyebrow" style={{ textAlign: "center", fontSize: "0.95rem" }}>
        🎉 The wheel has spoken
      </p>
      <div className="stack" style={{ alignItems: "center", gap: 0 }}>
        <div className="reveal-face" style={{ "--pc": player.color } as CSSProperties}>
          {player.face ?? player.name[0]?.toUpperCase()}
          <span className="reveal-crown" aria-hidden>
            👑
          </span>
        </div>
        <div className="ribbon">{player.name}</div>
      </div>
      <p className="turn-ask">What will it be?</p>

      <div className="td-cards">
        <motion.button
          className="td-card td-card--truth"
          initial={{ y: 40, scale: 0.86, rotate: 0, opacity: 0 }}
          animate={{ y: 0, scale: 1, rotate: -5, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.25 }}
          whileTap={{ scale: 0.92, rotate: 0 }}
          onClick={() => choose("TRUTH")}
        >
          <span className="td-icon" aria-hidden>
            <TruthArt size={72} />
          </span>
          <span className="td-word">TRUTH</span>
          <small>Tell us something real!</small>
        </motion.button>
        <motion.button
          className="td-card td-card--dare"
          initial={{ y: 40, scale: 0.86, rotate: 0, opacity: 0 }}
          animate={{ y: 10, scale: 1, rotate: 5, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.33 }}
          whileTap={{ scale: 0.92, rotate: 0 }}
          onClick={() => choose("DARE")}
        >
          <span className="td-icon" aria-hidden>
            <DareArt size={72} />
          </span>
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
        sfx.timeUp();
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
  swapsLeft,
}: {
  player: Player;
  question: Question;
  onDone: () => void;
  onSkip: () => void;
  onAnother: () => void;
  swapsLeft: number;
}) {
  const isTruth = question.type === "TRUTH";
  const words = question.content.split(" ");
  // Solid tokens: white tab text ≥ 4.5:1 on both.
  const accent = isTruth ? "var(--truth-solid)" : "var(--dare-solid)";
  const duration = question.dare?.durationSec ?? null;

  return (
    <div className="stack" style={{ flex: 1, gap: 22, perspective: 1200 }}>
      <p className="q-owner">
        <Face player={player} size={28} />
        <span>
          <strong>{player.name}</strong>&apos;s {isTruth ? "truth" : "dare"}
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
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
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

      {duration && <Timer key={`timer-${question.id}`} seconds={duration} />}

      <div className="spacer" />
      <div className="stack">
        <motion.button whileTap={{ scale: 0.95 }} className="btn btn--done btn--block" onClick={() => {
            buzz(40);
            sfx.done();
            onDone();
          }}>
          ✓ Done
        </motion.button>
        <div className="row">
          <button
            className="btn btn--outline"
            style={{ flex: 1 }}
            onClick={() => {
              sfx.skip();
              onSkip();
            }}
          >
            ⤼ Skip turn
          </button>
          <button
            className="btn btn--outline"
            style={{ flex: 1 }}
            onClick={onAnother}
            disabled={swapsLeft <= 0}
            aria-label={swapsLeft > 0 ? `Another question, ${swapsLeft} swap${swapsLeft === 1 ? "" : "s"} left` : "No swaps left this turn"}
          >
            {swapsLeft > 0 ? `⇄ Another (${swapsLeft})` : "No swaps left"}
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
  onEndGame,
}: {
  players: Player[];
  rounds: Round[];
  lastPlayerId?: string;
  onNext: () => void;
  onEndGame: () => void;
}) {
  const [confirmEnd, setConfirmEnd] = useState(false);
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
      <div className="stack" style={{ alignItems: "center", gap: 8 }}>
        <h2 className="title">
          Score<em>board</em> 🏆
        </h2>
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
            <span style={{ fontSize: "1.5rem" }} aria-hidden>
              {icon}
            </span>
            <b>{n}</b>
            <small>{label}</small>
          </motion.div>
        ))}
      </div>

      <div className="spacer" />
      {confirmEnd ? (
        // Ending wipes the saved game, so it gets one inline confirmation, right where it was tapped.
        <motion.div className="end-confirm card" role="alertdialog" aria-label="End game?" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <p>
            <strong>End this game?</strong> You&apos;ll see the final scores, then players and history are cleared.
          </p>
          <div className="row">
            <button className="btn btn--outline" style={{ flex: 1 }} onClick={() => setConfirmEnd(false)} autoFocus>
              Keep playing
            </button>
            <button className="btn btn--danger" style={{ flex: 1 }} onClick={onEndGame}>
              <Flag size={18} aria-hidden /> End game
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          <button className="btn btn--primary btn--block" onClick={onNext}>
            Back to the Wheel →
          </button>
          <button className="btn btn--outline btn--danger-outline btn--block" onClick={() => setConfirmEnd(true)}>
            <Flag size={18} aria-hidden /> End game
          </button>
        </>
      )}
    </div>
  );
}

export interface FinalScores {
  players: Player[];
  rounds: Round[];
}

/** Final card shown after End game. The saved game is already cleared; this renders a snapshot. */
export function EndGameScreen({ scores, onNewGame }: { scores: FinalScores; onNewGame: () => void }) {
  const rows = scores.players
    .map((p) => {
      const mine = scores.rounds.filter((r) => r.playerId === p.id);
      const truths = mine.filter((r) => r.outcome === "DONE" && r.type === "TRUTH").length;
      const dares = mine.filter((r) => r.outcome === "DONE" && r.type === "DARE").length;
      const skips = mine.filter((r) => r.outcome === "SKIPPED").length;
      return { p, truths, dares, skips, done: truths + dares };
    })
    .sort((a, b) => b.done - a.done || b.dares - a.dares || a.skips - b.skips);

  const top = (key: "done" | "dares" | "truths" | "skips") => {
    const best = Math.max(0, ...rows.map((r) => r[key]));
    return best > 0 ? rows.filter((r) => r[key] === best).map((r) => r.p.name).join(" & ") : null;
  };
  const mvp = top("done");
  const mvpRow = rows.find((r) => r.p.name === mvp?.split(" & ")[0]);
  const sideAwards = [
    { icon: "🔥", title: "Daredevil", who: top("dares") },
    { icon: "🤫", title: "Open book", who: top("truths") },
  ].filter((a) => a.who);
  const totalRounds = scores.rounds.filter((r) => r.outcome === "DONE").length;

  return (
    <div className="stack" style={{ flex: 1, gap: 18, position: "relative" }}>
      <Confetti count={40} />
      <motion.div
        className="end-card"
        initial={{ y: 30, scale: 0.92, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
      >
        <span className="end-tab">GAME OVER</span>
        <p className="end-sub">
          {totalRounds} round{totalRounds === 1 ? "" : "s"} · {scores.players.length} players
        </p>

        {mvp && mvpRow && (
          <motion.div
            className="mvp"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.25 }}
          >
            <span className="mvp-crown" aria-hidden>
              👑
            </span>
            <Face player={mvpRow.p} size={56} />
            <small>MVP</small>
            <strong>{mvp}</strong>
            <span className="mvp-score">{mvpRow.done} completed</span>
          </motion.div>
        )}

        {sideAwards.length > 0 && (
          <div className="awards">
            {sideAwards.map((a) => (
              <div key={a.title} className="award">
                <span aria-hidden>{a.icon}</span>
                <small>{a.title}</small>
                <strong>{a.who}</strong>
              </div>
            ))}
          </div>
        )}

        <table className="end-table">
          <thead>
            <tr>
              <th scope="col">Player</th>
              <th scope="col" title="Truths">
                Truths
              </th>
              <th scope="col" title="Dares">
                Dares
              </th>
              <th scope="col" title="Skipped">
                Skips
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, truths, dares, skips }, i) => (
              <motion.tr key={p.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.06 }}>
                <th scope="row">
                  <span className="end-player">
                    <span className="end-rank">{i + 1}</span>
                    <Face player={p} size={28} />
                    {p.name}
                  </span>
                </th>
                <td>{truths}</td>
                <td>{dares}</td>
                <td className={skips ? "end-skip" : undefined}>{skips}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      <div className="spacer" />
      <button className="btn btn--primary btn--block" onClick={onNewGame}>
        <RotateCcw size={20} strokeWidth={2.6} aria-hidden /> New game
      </button>
      <Link href="/" className="btn btn--outline btn--block">
        <House size={18} aria-hidden /> Home
      </Link>
    </div>
  );
}
