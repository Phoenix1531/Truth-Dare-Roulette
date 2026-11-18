"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Player } from "@/lib/game/engine";

interface WheelProps {
  players: Player[];
  /** Index to land on; set by the parent right before calling spin. */
  onSpinRequest: () => number;
  onLanded: (index: number) => void;
  disabled?: boolean;
}

const R = 100;

function segmentPath(i: number, n: number): string {
  if (n === 1) return `M0 ${-R} A${R} ${R} 0 1 1 -0.01 ${-R} Z`;
  const a0 = (i / n) * Math.PI * 2;
  const a1 = ((i + 1) / n) * Math.PI * 2;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M0 0 L${R * Math.sin(a0)} ${-R * Math.cos(a0)} A${R} ${R} 0 ${large} 1 ${R * Math.sin(a1)} ${-R * Math.cos(a1)} Z`;
}

export function Wheel({ players, onSpinRequest, onLanded, disabled }: WheelProps) {
  const scope = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const pointer = useRef<SVGSVGElement>(null);
  const rotation = useRef(0);
  const spinning = useRef(false);
  const chase = useRef<gsap.core.Tween | null>(null);
  const n = players.length;
  const seg = 360 / n;

  // Idle sway so the wheel feels alive before the first spin.
  const { contextSafe } = useGSAP(
    () => {
      gsap.fromTo(rotor.current, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)" });
      chase.current = gsap.to(".bulb", { opacity: 0.25, duration: 0.35, stagger: { each: 0.06, repeat: -1, yoyo: true } });
      gsap.to(".sparkle", { scale: 1.4, opacity: 0.4, rotate: 45, duration: 1.1, stagger: 0.3, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope, dependencies: [n] },
  );

  const spin = contextSafe(() => {
    if (spinning.current || disabled || n === 0) return;
    spinning.current = true;
    const target = onSpinRequest();

    const jitter = (Math.random() - 0.5) * seg * 0.7;
    const landing = -((target + 0.5) * seg) + jitter;
    const current = rotation.current;
    const base = current - (((current % 360) + 360) % 360);
    const final = base + 360 * (6 + Math.floor(Math.random() * 3)) + (((landing % 360) + 360) % 360);

    let lastSeg = Math.floor(current / seg);
    const proxy = { r: current };

    chase.current?.timeScale(4);
    gsap.to(".wheel-hub", { scale: 0.88, duration: 0.15, yoyo: true, repeat: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        chase.current?.timeScale(1);
        gsap.fromTo(".wheel-glow", { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25, duration: 0.9, ease: "power2.out" });
        rotation.current = final;
        spinning.current = false;
        gsap.fromTo(pointer.current, { scale: 1.4 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
        onLanded(target);
      },
    });

    // Wind-up: a small pull backwards, then release.
    tl.to(proxy, {
      r: current - 18,
      duration: 0.35,
      ease: "power2.out",
      onUpdate: () => gsap.set(rotor.current, { rotation: proxy.r }),
    }).to(proxy, {
      r: final,
      duration: 5.2,
      ease: "power4.out",
      onUpdate: () => {
        gsap.set(rotor.current, { rotation: proxy.r });
        const s = Math.floor(proxy.r / seg);
        if (s !== lastSeg) {
          lastSeg = s;
          gsap.fromTo(pointer.current, { rotation: -22 }, { rotation: 0, duration: 0.25, ease: "elastic.out(1.2, 0.3)" });
          if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(4);
        }
      },
    });
  });

  const bulbs = 24;

  return (
    <div className="wheel-wrap" ref={scope}>
      <div className="wheel-glow" aria-hidden />
      {[
        [-6, 8, "✦", 22],
        [92, 4, "✦", 16],
        [-4, 88, "✦", 14],
        [96, 82, "✦", 22],
      ].map(([x, y, ch, size], i) => (
        <span key={i} className="sparkle" style={{ left: `${x}%`, top: `${y}%`, fontSize: size as number, color: i % 2 ? "#ffd93d" : "#ff5fa2" }} aria-hidden>
          {ch}
        </span>
      ))}

      <svg ref={pointer} className="wheel-pointer" viewBox="0 0 40 48" aria-hidden>
        <path d="M20 46 L4 10 Q20 -4 36 10 Z" fill="#ff4f8b" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="20" cy="14" r="4" fill="#fff" />
      </svg>

      <svg className="wheel-frame" viewBox="-110 -110 220 220" aria-hidden>
        <defs>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffb36b" />
            <stop offset="50%" stopColor="#ff4f8b" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle r="109" fill="url(#rim)" />
        <circle r="101" fill="#2a1150" />
        {Array.from({ length: bulbs }, (_, i) => {
          const a = (i / bulbs) * Math.PI * 2;
          return <circle key={i} className="bulb" cx={105 * Math.sin(a)} cy={-105 * Math.cos(a)} r="2.6" fill="#fff6c2" />;
        })}
      </svg>

      <div className="wheel-rotor" ref={rotor}>
        <svg viewBox="-100 -100 200 200" role="img" aria-label="Player roulette wheel">
          <defs>
            <radialGradient id="shine" cx="50%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {players.map((p, i) => {
            const mid = ((i + 0.5) / n) * 360;
            const label = p.name.length > 9 ? `${p.name.slice(0, 8)}…` : p.name;
            return (
              <g key={p.id}>
                <path d={segmentPath(i, n)} fill={p.color} stroke="#2a1150" strokeWidth="1.2" />
                <text
                  transform={`rotate(${mid}) translate(0 ${-R * 0.64}) rotate(${n > 2 ? 90 : 0})`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#fff"
                  stroke="rgba(42,17,80,0.55)"
                  strokeWidth="3"
                  paintOrder="stroke"
                  style={{ fontFamily: "var(--font-display)" }}
                  fontSize={n > 8 ? 10 : n > 5 ? 13 : 17}
                >
                  {label}
                </text>
              </g>
            );
          })}
          <circle r={R} fill="url(#shine)" pointerEvents="none" />
        </svg>
      </div>

      <button className="wheel-hub" onClick={spin} disabled={disabled} aria-label="Spin the wheel">
        SPIN
      </button>
    </div>
  );
}
