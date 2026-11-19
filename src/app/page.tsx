"use client";

import Link from "next/link";
import { CircleQuestionMark, Crown, Info, PenLine, Play } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Brand";
import { StringLights } from "@/components/art";

const SLICES = ["#8b5cf6", "#ff4f8b", "#ffc93d", "#3b9cff", "#ff7a59", "#c084fc", "#ff4f8b", "#ffc93d"];

function HeroWheel() {
  const bulbs = 16;
  return (
    <svg className="hero-wheel" viewBox="-115 -115 230 230" aria-hidden>
      <defs>
        <radialGradient id="hw-rim" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffb86b" />
          <stop offset="100%" stopColor="#e2557a" />
        </radialGradient>
      </defs>
      <circle r="112" fill="url(#hw-rim)" />
      <circle r="98" fill="#2a1150" />
      <g className="hero-slices">
        {SLICES.map((c, i) => {
          const a0 = (i / SLICES.length) * Math.PI * 2;
          const a1 = ((i + 1) / SLICES.length) * Math.PI * 2;
          return <path key={i} d={`M0 0 L${94 * Math.sin(a0)} ${-94 * Math.cos(a0)} A94 94 0 0 1 ${94 * Math.sin(a1)} ${-94 * Math.cos(a1)} Z`} fill={c} />;
        })}
      </g>
      {[0, 1].map((group) => (
        <g key={group} className={group ? "bulbs-b" : "bulbs-a"}>
          {Array.from({ length: bulbs / 2 }, (_, k) => {
            const a = ((k * 2 + group) / bulbs) * Math.PI * 2;
            return <circle key={k} cx={105 * Math.sin(a)} cy={-105 * Math.cos(a)} r="4.5" fill="#fff6c2" />;
          })}
        </g>
      ))}
      <circle r="30" fill="#ffd93d" stroke="#f59e0b" strokeWidth="4" />
      <path
        className="hero-star"
        d="M0 -20 L6 -6 L21 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-21 -6 L-6 -6 Z"
        fill="#fff8d6"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const HOW_TO = [
  ["🎡", "Add your crew and spin the wheel."],
  ["🤔", "Whoever it lands on picks Truth or Dare."],
  ["🃏", "Answer or perform — or skip if it's not your vibe."],
  ["🔁", "Spin again. Questions never repeat in a game."],
];

export default function Home() {
  const [howTo, setHowTo] = useState(false);

  return (
    <main className="screen home">
      <div className="lights-top" aria-hidden>
        <StringLights />
      </div>
      <div className="game-header">
        <span className="icon-badge" aria-hidden>
          <Crown size={20} strokeWidth={2.4} />
        </span>
        <span />
        <button className="icon-btn" onClick={() => setHowTo(true)} aria-label="How to play">
          <CircleQuestionMark size={22} strokeWidth={2.4} aria-hidden />
        </button>
      </div>

      <div className="home-hero">
        <Logo />
        <div className="hero-wheel-wrap">
          <HeroWheel />
        </div>
        <p className="hero-sub">
          Spin the wheel. <span>Face the moment.</span>
        </p>
      </div>

      <div className="home-actions">
        <Link href="/play" className="btn btn--primary btn--block btn--xl play-cta">
          <Play size={24} strokeWidth={0} fill="currentColor" aria-hidden /> Start Playing
        </Link>
        <div className="row">
          <Link href="/contribute" className="btn btn--outline" style={{ flex: 1 }}>
            <PenLine size={18} strokeWidth={2.4} aria-hidden /> Submit
          </Link>
          <button className="btn btn--outline" style={{ flex: 1 }} onClick={() => setHowTo(true)}>
            <Info size={18} strokeWidth={2.4} aria-hidden /> How to Play
          </button>
        </div>
      </div>

      <AnimatePresence>
        {howTo && (
          <motion.div
            onClick={() => setHowTo(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(8,3,20,0.75)", zIndex: 40, display: "grid", alignItems: "end" }}
          >
            <motion.div
              className="sheet stack"
              role="dialog"
              aria-modal="true"
              aria-labelledby="how-title"
              onKeyDown={(e) => e.key === "Escape" && setHowTo(false)}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <h2 id="how-title" className="title" style={{ textAlign: "center" }}>
                How to <em>Play</em>
              </h2>
              {HOW_TO.map(([icon, text], i) => (
                <motion.div key={i} className="how-row" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.07 }}>
                  <span aria-hidden>{icon}</span>
                  <span>{text}</span>
                </motion.div>
              ))}
              <button className="btn btn--primary btn--block" style={{ marginTop: 8 }} onClick={() => setHowTo(false)} autoFocus>
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
