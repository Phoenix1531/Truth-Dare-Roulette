"use client";

import Link from "next/link";
import { Crown, Download, ExternalLink, Info, PenLine, Play, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Brand";
import { StringLights } from "@/components/art";
import { usePwaInstall } from "@/lib/usePwaInstall";
import { AdminLogin } from "@/components/admin/AdminLogin";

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
  ["🃏", "Answer or perform, or skip if it's not your vibe."],
  ["🔁", "Spin again. Questions never repeat in a game."],
];

const IOS_INSTALL = [
  ["📤", "Tap the Share button in your browser (the square with an arrow)."],
  ["➕", "Scroll down and tap Add to Home Screen."],
  ["✅", "Tap Add. Truth or Dare now opens full screen from your home screen, and works offline."],
];

const DEVELOPER = { name: "Arjun Kotha", link: "https://www.linkedin.com/in/arjun-kotha", linkLabel: "LinkedIn" };

const PRIVACY = [
  ["📱", "No sign-up. Player names, scores and game history stay on this device and are cleared when you end the game."],
  ["📶", "After your first visit the whole game, including every question, is saved on this device, so it opens and plays with no signal."],
  ["✍️", "Questions you submit are sent to our server and reviewed before anyone sees them. Please don't include personal details."],
  ["🔞", "Mature content is off by default. Only turn it on if everyone playing is 18 or older. Every dare can be skipped."],
  ["🚫", "No ads, no analytics, no tracking cookies. Our host, Embarko, keeps basic visit counts and server logs."],
  [
    "©",
    "The question library is a curated collection owned by Truth or Dare Roulette. Scraping, bulk downloading, republishing or using it to train AI models is prohibited without our written permission.",
  ],
];

const COPYRIGHT = `© ${new Date().getFullYear()} ${DEVELOPER.name}. All rights reserved.`;

export default function Home() {
  const [sheet, setSheet] = useState<"how" | "about" | "install" | "admin" | null>(null);
  const router = useRouter();
  // Secret admin entrance: tap the crown 15 times in a row, like unlocking developer options.
  // The 15th tap asks the server for a short unlock pass; without it /admin is a 404.
  const TAPS_TO_UNLOCK = 15;
  const taps = useRef({ count: 0, last: 0 });
  const [tapHint, setTapHint] = useState("");
  const tapCrown = async () => {
    const now = Date.now();
    const t = taps.current;
    t.count = now - t.last > 3000 ? 1 : t.count + 1;
    t.last = now;
    const left = TAPS_TO_UNLOCK - t.count;
    if (left > 0) {
      setTapHint(left <= 3 ? `${left} tap${left === 1 ? "" : "s"} away…` : "");
      return;
    }
    t.count = 0;
    setTapHint("");
    const res = await fetch("/api/admin/unlock", { method: "POST" }).catch(() => null);
    if (res?.ok) setSheet("admin");
  };
  const { mode: installMode, install } = usePwaInstall();
  const close = () => setSheet(null);

  return (
    <main className="screen home">
      <div className="lights-top" aria-hidden>
        <StringLights />
      </div>
      <div className="game-header">
        {installMode === "none" ? (
          <button type="button" className="icon-badge crown-btn" onClick={tapCrown} aria-label="Truth or Dare crown">
            <Crown size={20} strokeWidth={2.4} aria-hidden />
            {tapHint && (
              <span className="tap-hint" role="status">
                {tapHint}
              </span>
            )}
          </button>
        ) : (
          <button
            className="icon-btn install-btn"
            onClick={() => (installMode === "prompt" ? install() : setSheet("install"))}
            aria-label="Install the app"
            aria-haspopup={installMode === "ios" ? "dialog" : undefined}
          >
            <Download size={20} strokeWidth={2.6} aria-hidden />
          </button>
        )}
        <span />
        <button className="icon-btn" onClick={() => setSheet("about")} aria-label="About and privacy" aria-haspopup="dialog">
          <ShieldCheck size={20} strokeWidth={2.4} aria-hidden />
        </button>
      </div>

      <div className="home-hero">
        <Logo />
        <div className="hero-wheel-wrap">
          <HeroWheel />
        </div>
        <p className="hero-sub">
          It&apos;s all fun and games <span>until the wheel stops on you.</span>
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
          <button className="btn btn--outline" style={{ flex: 1 }} onClick={() => setSheet("how")}>
            <Info size={18} strokeWidth={2.4} aria-hidden /> How to Play
          </button>
        </div>
      </div>

      <AnimatePresence>
        {sheet && (
          <motion.div
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(8,3,20,0.75)", zIndex: 40, display: "grid", alignItems: "end" }}
          >
            <motion.div
              className="sheet stack"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sheet-title"
              onKeyDown={(e) => e.key === "Escape" && close()}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{ maxHeight: "88dvh", overflowY: "auto" }}
            >
              <h2 id="sheet-title" className="title" style={{ textAlign: "center" }}>
                {sheet === "how" ? (
                  <>
                    How to <em>Play</em>
                  </>
                ) : sheet === "install" ? (
                  <>
                    Install the <em>App</em>
                  </>
                ) : sheet === "admin" ? (
                  <>
                    Admin <em>Access</em>
                  </>
                ) : (
                  <>
                    About &amp; <em>Privacy</em>
                  </>
                )}
              </h2>

              {sheet === "about" && (
                <>
                  <section className="dev-card" aria-label="Developer">
                    <span className="dev-ribbon">Developer</span>
                    <span className="dev-avatar" aria-hidden>
                      {DEVELOPER.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </span>
                    <strong className="dev-name">{DEVELOPER.name}</strong>
                    <small className="dev-role">Designed &amp; built Truth or Dare Roulette</small>
                    <a className="btn btn--yellow dev-cta" href={DEVELOPER.link} target="_blank" rel="noopener noreferrer" autoFocus>
                      Connect on {DEVELOPER.linkLabel} <ExternalLink size={16} strokeWidth={2.6} aria-hidden />
                    </a>
                  </section>
                  <h3 className="section-label" style={{ margin: "6px 0 0" }}>
                    Your data &amp; safety
                  </h3>
                </>
              )}

              {sheet === "admin" && <AdminLogin onSuccess={() => router.push("/admin")} />}

              {(sheet === "admin" ? [] : sheet === "how" ? HOW_TO : sheet === "install" ? IOS_INSTALL : PRIVACY).map(([icon, text], i) => (
                <motion.div key={`${sheet}-${i}`} className="how-row" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.06 }}>
                  <span aria-hidden>{icon}</span>
                  <span>{text}</span>
                </motion.div>
              ))}
              {sheet === "about" && <p className="copyright">{COPYRIGHT}</p>}
              {sheet !== "admin" && (
                <button className="btn btn--primary btn--block" style={{ marginTop: 8 }} onClick={close} autoFocus={sheet !== "about"}>
                  Got it!
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
