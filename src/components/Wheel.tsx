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
  const n = players.length;
  const seg = 360 / n;

  // Idle sway so the wheel feels alive before the first spin.
  const { contextSafe } = useGSAP(
    () => {
      gsap.fromTo(rotor.current, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)" });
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

    const tl = gsap.timeline({
      onComplete: () => {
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

  return (
    <div className="wheel-wrap" ref={scope}>
      <svg ref={pointer} className="wheel-pointer" viewBox="0 0 36 44" aria-hidden>
        <path d="M18 44 L2 8 Q18 -4 34 8 Z" fill="#ffd93d" stroke="#170a35" strokeWidth="3" />
      </svg>

      <svg className="wheel-frame" viewBox="-110 -110 220 220" aria-hidden>
        <circle r="108" fill="#170a35" stroke="#8b5cf6" strokeWidth="2" />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <circle key={i} cx={104 * Math.sin(a)} cy={-104 * Math.cos(a)} r="2.2" fill={i % 2 ? "#ffd93d" : "#ff5fa2"} />;
        })}
      </svg>

      <div className="wheel-rotor" ref={rotor}>
        <svg viewBox="-100 -100 200 200" role="img" aria-label="Player roulette wheel">
          <defs>
            <radialGradient id="shine" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {players.map((p, i) => {
            const mid = ((i + 0.5) / n) * 360;
            return (
              <g key={p.id}>
                <path d={segmentPath(i, n)} fill={p.color} stroke="#170a35" strokeWidth="1.5" />
                <text
                  transform={`rotate(${mid}) translate(0 ${-R * 0.62}) rotate(${n > 2 ? 90 : 0})`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#170a35"
                  fontWeight="700"
                  fontSize={n > 8 ? 8 : n > 5 ? 10 : 12}
                >
                  {p.name.length > 10 ? `${p.name.slice(0, 9)}…` : p.name}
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
