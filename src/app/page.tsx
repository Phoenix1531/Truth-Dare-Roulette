"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Logo } from "@/components/Brand";

const SLICES = ["#8b5cf6", "#ff4f8b", "#ffc93d", "#3b9cff", "#ff7a59", "#c084fc", "#ff4f8b", "#ffc93d"];

function HeroWheel() {
  const bulbs = 16;
  return (
    <svg className="hero-wheel" width="230" height="230" viewBox="-115 -115 230 230" aria-hidden>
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
      {Array.from({ length: bulbs }, (_, i) => {
        const a = (i / bulbs) * Math.PI * 2;
        return <circle key={i} className="hero-bulb" cx={105 * Math.sin(a)} cy={-105 * Math.cos(a)} r="4.5" fill="#fff6c2" />;
      })}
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
  const ref = useRef<HTMLElement>(null);
  const [howTo, setHowTo] = useState(false);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "back.out(1.8)" } });
      tl.from(".logo", { y: -40, scale: 0.6, opacity: 0, duration: 0.8 })
        .from(".hero-wheel", { scale: 0, rotate: -180, duration: 1, ease: "back.out(1.4)" }, "-=0.4")
        .from(".hero-sub", { y: 20, opacity: 0, duration: 0.5 }, "-=0.4")
        .from(".hero-cta", { y: 30, opacity: 0, stagger: 0.08, duration: 0.6 }, "-=0.3");
      gsap.to(".hero-slices", { rotate: 360, transformOrigin: "50% 50%", duration: 18, repeat: -1, ease: "none" });
      gsap.to(".hero-star", { scale: 1.15, transformOrigin: "50% 50%", duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".hero-bulb", { opacity: 0.25, duration: 0.4, stagger: { each: 0.08, repeat: -1, yoyo: true } });
      gsap.to(".logo", { y: -6, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1 });
    },
    { scope: ref },
  );

  return (
    <main className="screen" ref={ref} style={{ alignItems: "center", textAlign: "center" }}>
      <div className="game-header" style={{ width: "100%" }}>
        <span className="icon-btn" aria-hidden>
          👑
        </span>
        <span />
        <Link href="/contribute" className="icon-btn" aria-label="Submit a question">
          ✍️
        </Link>
      </div>

      <Logo />
      <HeroWheel />

      <p className="hero-sub" style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600, lineHeight: 1.35 }}>
        Spin the wheel.
        <br />
        Face the moment.
      </p>

      <div className="stack" style={{ width: "100%", marginTop: "auto" }}>
        <Link href="/play" className="btn btn--primary btn--block hero-cta">
          Start Playing →
        </Link>
        <div className="row hero-cta">
          <Link href="/contribute" className="btn btn--outline" style={{ flex: 1 }}>
            ✍️ Submit
          </Link>
          <button className="btn btn--outline" style={{ flex: 1 }} onClick={() => setHowTo(true)}>
            ⓘ How to Play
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
            style={{ position: "fixed", inset: 0, background: "rgba(8,3,20,0.7)", backdropFilter: "blur(6px)", zIndex: 40, display: "grid", alignItems: "end" }}
          >
            <motion.div
              className="card stack"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{ maxWidth: 480, width: "100%", margin: "0 auto", borderRadius: "28px 28px 0 0", background: "#1d0b40", padding: "24px 20px 36px", textAlign: "left" }}
            >
              <h2 className="title" style={{ textAlign: "center" }}>
                How to Play
              </h2>
              {HOW_TO.map(([icon, text], i) => (
                <motion.div key={i} className="row" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.07 }}>
                  <span style={{ fontSize: "1.6rem" }}>{icon}</span>
                  <span>{text}</span>
                </motion.div>
              ))}
              <button className="btn btn--primary btn--block" style={{ marginTop: 8 }} onClick={() => setHowTo(false)}>
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
