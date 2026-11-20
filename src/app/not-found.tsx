import type { Metadata } from "next";
import Link from "next/link";
import { House, Play } from "lucide-react";
import { StringLights } from "@/components/art";

export const metadata: Metadata = {
  title: "Page not found · Truth or Dare Roulette",
  robots: { index: false },
};

/** An empty wheel: rim and bulbs, but no slices left to land on. */
function EmptyWheel() {
  const bulbs = 16;
  return (
    <svg className="nf-wheel" viewBox="-115 -115 230 230" aria-hidden>
      <circle r="112" fill="#ff7a59" />
      <circle r="98" fill="#2a1150" />
      <circle r="94" fill="none" stroke="rgba(196,170,255,0.25)" strokeWidth="2" strokeDasharray="6 10" />
      {[0, 1].map((group) => (
        <g key={group} className={group ? "bulbs-b" : "bulbs-a"}>
          {Array.from({ length: bulbs / 2 }, (_, k) => {
            const a = ((k * 2 + group) / bulbs) * Math.PI * 2;
            return <circle key={k} cx={105 * Math.sin(a)} cy={-105 * Math.cos(a)} r="4.5" fill="#fff6c2" />;
          })}
        </g>
      ))}
      <text y="22" textAnchor="middle" fill="#ffd93d" fontSize="64" style={{ fontFamily: "var(--font-display)" }}>
        ?
      </text>
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="screen home nf">
      <div className="lights-top" aria-hidden>
        <StringLights />
      </div>

      <div className="home-hero">
        <p className="nf-code" aria-hidden>
          404
        </p>
        <div className="nf-wheel-wrap">
          <EmptyWheel />
        </div>
        <h1 className="title nf-title">
          This spin landed <em>nowhere.</em>
        </h1>
        <p className="muted nf-text">The page you&apos;re looking for doesn&apos;t exist, or it chickened out. Truth is, it&apos;s gone.</p>
      </div>

      <div className="home-actions">
        <Link href="/play" className="btn btn--primary btn--block btn--xl">
          <Play size={24} strokeWidth={0} fill="currentColor" aria-hidden /> Start Playing
        </Link>
        <Link href="/" className="btn btn--outline btn--block">
          <House size={18} aria-hidden /> Back to home
        </Link>
      </div>
    </main>
  );
}
