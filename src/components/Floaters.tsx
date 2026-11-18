"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const COLORS = ["#8b5cf6", "#ff5fa2", "#ffd93d", "#ff6b6b", "#38bdf8"];

/** Slow-drifting carnival lights behind every screen. */
export function Floaters() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const dots = gsap.utils.toArray<HTMLElement>("i", ref.current);
      dots.forEach((dot) => {
        gsap.set(dot, {
          x: gsap.utils.random(0, window.innerWidth),
          y: gsap.utils.random(0, window.innerHeight),
          scale: gsap.utils.random(0.5, 1.4),
        });
        gsap.to(dot, {
          x: `+=${gsap.utils.random(-120, 120)}`,
          y: `+=${gsap.utils.random(-160, 160)}`,
          opacity: gsap.utils.random(0.15, 0.6),
          duration: gsap.utils.random(6, 12),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: ref },
  );

  return (
    <div className="floaters" ref={ref} aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <i
          key={i}
          style={{
            width: 6 + (i % 4) * 4,
            height: 6 + (i % 4) * 4,
            background: COLORS[i % COLORS.length],
            boxShadow: `0 0 18px ${COLORS[i % COLORS.length]}`,
          }}
        />
      ))}
    </div>
  );
}
