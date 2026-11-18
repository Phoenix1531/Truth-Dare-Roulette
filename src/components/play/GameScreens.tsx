"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Player } from "@/lib/game/engine";
import type { Question, QuestionType } from "@/lib/questions/types";

/** Spotlight reveal of the chosen player, then Truth / Dare cards. */
export function ChooseScreen({ player, onChoose }: { player: Player; onChoose: (t: QuestionType) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.from(".burst i", {
        scale: 0,
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.01,
      })
        .to(".burst i", { opacity: 0, duration: 0.5 }, "-=0.4")
        .from(".chosen-name", { scale: 0.2, opacity: 0, duration: 0.7, ease: "elastic.out(1, 0.5)" }, 0.05)
        .from(".choice", { y: 120, opacity: 0, rotate: (i: number) => (i ? 12 : -12), stagger: 0.12, duration: 0.6, ease: "back.out(1.7)" }, 0.5);
    },
    { scope: ref },
  );

  return (
    <div className="stack screen--center" ref={ref} style={{ flex: 1, gap: 32, position: "relative" }}>
      <div className="burst" aria-hidden style={{ position: "absolute", top: "18%", left: "50%" }}>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          const d = 110 + (i % 3) * 40;
          return (
            <i
              key={i}
              style={{
                position: "absolute",
                width: 10,
                height: 10,
                borderRadius: i % 2 ? "50%" : 2,
                background: ["#ffd93d", "#ff5fa2", "#8b5cf6", "#ff6b6b"][i % 4],
                transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`,
              }}
            />
          );
        })}
      </div>

      <div className="stack chosen-name" style={{ alignItems: "center", gap: 12 }}>
        <span className="avatar" style={{ background: player.color, width: 84, height: 84, fontSize: "2.4rem", boxShadow: `0 0 50px ${player.color}` }}>
          {player.name[0]?.toUpperCase()}
        </span>
        <h2 className="display" style={{ fontSize: "2.6rem" }}>
          {player.name}
        </h2>
        <p className="muted">Pick your poison.</p>
      </div>

      <div className="choice-grid">
        <motion.button className="choice choice--truth" whileTap={{ scale: 0.92 }} whileHover={{ y: -6 }} onClick={() => onChoose("TRUTH")}>
          <span>🤫</span>TRUTH
        </motion.button>
        <motion.button className="choice choice--dare" whileTap={{ scale: 0.92 }} whileHover={{ y: -6 }} onClick={() => onChoose("DARE")}>
          <span>🔥</span>DARE
        </motion.button>
      </div>
    </div>
  );
}

export function QuestionScreen({
  player,
  question,
  onDone,
  onSkip,
}: {
  player: Player;
  question: Question;
  onDone: () => void;
  onSkip: () => void;
}) {
  const isTruth = question.type === "TRUTH";
  const words = question.content.split(" ");

  return (
    <div className="stack" style={{ flex: 1, gap: 20, perspective: 1200 }}>
      <p className="muted" style={{ textAlign: "center" }}>
        <strong style={{ color: player.color }}>{player.name}</strong>, here&apos;s your {isTruth ? "truth" : "dare"}
      </p>

      <motion.div
        key={question.id}
        className={`question-card ${isTruth ? "question-card--truth" : "question-card--dare"}`}
        initial={{ rotateY: -110, scale: 0.7, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <span className="tag">
          {isTruth ? "Truth" : "Dare"} · {question.difficulty.toLowerCase()}
        </span>
        <p className="q-text">
          {words.map((w, i) => (
            <motion.span
              key={`${question.id}-${i}`}
              style={{ display: "inline-block", marginRight: "0.28em" }}
              initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.35 + i * 0.045, duration: 0.35 }}
            >
              {w}
            </motion.span>
          ))}
        </p>
        <span style={{ position: "absolute", right: -10, bottom: -30, fontSize: "9rem", opacity: 0.15 }} aria-hidden>
          {isTruth ? "🤫" : "🔥"}
        </span>
      </motion.div>

      <div className="spacer" />
      <div className="row">
        <button className="btn btn--ghost" style={{ flex: 1 }} onClick={onSkip}>
          Skip
        </button>
        <button className="btn btn--yellow" style={{ flex: 2 }} onClick={onDone}>
          Done ✓
        </button>
      </div>
    </div>
  );
}
