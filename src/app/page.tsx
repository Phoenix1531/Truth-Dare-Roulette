"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function Home() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "back.out(1.8)" } });
      tl.from(".hero-word", { y: 80, opacity: 0, rotate: () => gsap.utils.random(-12, 12), stagger: 0.12, duration: 0.8 })
        .from(".hero-sub", { y: 20, opacity: 0, duration: 0.5 }, "-=0.3")
        .from(".hero-cta", { scale: 0.6, opacity: 0, stagger: 0.1, duration: 0.6 }, "-=0.2");
      gsap.to(".hero-spinner", { rotate: 360, duration: 14, repeat: -1, ease: "none" });
    },
    { scope: ref },
  );

  return (
    <main className="screen screen--center" ref={ref}>
      <svg className="hero-spinner" width="140" height="140" viewBox="-50 -50 100 100" aria-hidden>
        {["#8b5cf6", "#ff5fa2", "#ffd93d", "#ff6b6b", "#38bdf8", "#4ade80"].map((c, i) => {
          const a0 = (i * 60 * Math.PI) / 180;
          const a1 = ((i + 1) * 60 * Math.PI) / 180;
          return (
            <path
              key={c}
              d={`M0 0 L${46 * Math.sin(a0)} ${-46 * Math.cos(a0)} A46 46 0 0 1 ${46 * Math.sin(a1)} ${-46 * Math.cos(a1)} Z`}
              fill={c}
            />
          );
        })}
        <circle r="12" fill="#ffd93d" stroke="#170a35" strokeWidth="4" />
      </svg>

      <div className="stack" style={{ gap: 4 }}>
        <h1 className="display">
          <span className="hero-word" style={{ display: "inline-block" }}>Truth</span>{" "}
          <span className="hero-word gradient-text" style={{ display: "inline-block" }}>or</span>{" "}
          <span className="hero-word" style={{ display: "inline-block" }}>Dare</span>
        </h1>
        <p className="hero-word eyebrow" style={{ display: "inline-block", fontSize: "1rem" }}>Roulette</p>
      </div>

      <p className="hero-sub muted" style={{ maxWidth: 300 }}>
        No bottle. No running out of questions. Just one phone and your crew.
      </p>

      <div className="stack" style={{ width: "100%", marginTop: 16 }}>
        <Link href="/play" className="btn btn--primary btn--block hero-cta">
          Start Playing
        </Link>
        <Link href="/contribute" className="btn btn--ghost btn--block hero-cta">
          Submit a Question
        </Link>
      </div>

      <p className="muted" style={{ fontSize: "0.8rem", marginTop: "auto" }}>Spin. Choose. Play.</p>
    </main>
  );
}
