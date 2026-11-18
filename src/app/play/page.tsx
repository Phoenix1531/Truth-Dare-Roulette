"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wheel } from "@/components/Wheel";
import { EnvironmentStep, PlayersStep, PreferencesStep } from "@/components/play/SetupSteps";
import { ChooseScreen, QuestionScreen } from "@/components/play/GameScreens";
import { DEFAULT_SETTINGS, clearGame, loadGame, saveGame, selectPlayerIndex, type GameState, type Round } from "@/lib/game/engine";
import { pickQuestion } from "@/lib/questions/engine";
import { useQuestionPool } from "@/lib/questions/useQuestionPool";
import { ENVIRONMENT_META, type Question, type QuestionType } from "@/lib/questions/types";

type Step = "players" | "env" | "prefs" | "wheel" | "choose" | "question";
const SETUP_STEPS: Step[] = ["players", "env", "prefs"];

const EMPTY: GameState = { players: [], settings: DEFAULT_SETTINGS, rounds: [], seenQuestionIds: [] };

export default function PlayPage() {
  const { pool } = useQuestionPool();
  const [game, setGame] = useState<GameState>(EMPTY);
  const [step, setStep] = useState<Step>("players");
  const [hydrated, setHydrated] = useState(false);
  const [current, setCurrent] = useState<{ playerIdx: number; question?: Question }>({ playerIdx: -1 });
  const [toast, setToast] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const saved = loadGame();
    if (saved && saved.players.length >= 2) {
      setGame(saved);
      setStep("wheel");
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveGame(game);
  }, [game, hydrated]);

  const showToast = (text: string, action?: { label: string; run: () => void }) => {
    clearTimeout(toastTimer.current);
    setToast({ text, action });
    toastTimer.current = setTimeout(() => setToast(null), action ? 6000 : 2800);
  };

  const player = game.players[current.playerIdx];
  const lastPlayerId = game.rounds.at(-1)?.playerId;

  const drawQuestion = (type: QuestionType, seen = game.seenQuestionIds) => {
    const result = pickQuestion(
      pool,
      type,
      { environment: game.settings.environment, difficulties: game.settings.difficulties, allowMature: game.settings.allowMature, playerCount: game.players.length },
      new Set(seen),
      game.settings.uniqueQuestions,
    );
    if (result.kind === "ok") {
      setCurrent((c) => ({ ...c, question: result.question }));
      setGame((g) => ({ ...g, seenQuestionIds: [...seen, result.question.id] }));
      setStep("question");
    } else if (result.kind === "exhausted") {
      showToast(`You've seen all ${result.poolSize} ${type.toLowerCase()}s for these settings.`, {
        label: "Reuse",
        run: () => {
          const keep = game.seenQuestionIds.filter((id) => !pool.find((q) => q.id === id && q.type === type));
          setToast(null);
          drawQuestion(type, keep);
        },
      });
    } else {
      showToast("No questions match these settings — try another difficulty.");
    }
  };

  const finishRound = (outcome: Round["outcome"]) => {
    if (!player || !current.question) return;
    const round: Round = { playerId: player.id, type: current.question.type, questionId: current.question.id, outcome, at: Date.now() };
    setGame((g) => ({
      ...g,
      rounds: [...g.rounds, round],
      players: outcome === "DONE" ? g.players.map((p) => (p.id === player.id ? { ...p, turns: p.turns + 1 } : p)) : g.players,
    }));
    if (outcome === "SKIPPED") {
      // Skipped questions stay in seenQuestionIds; draw a replacement of the same type.
      drawQuestion(current.question.type, [...game.seenQuestionIds]);
      return;
    }
    setCurrent({ playerIdx: -1 });
    setStep("wheel");
  };

  const newGame = () => {
    clearGame();
    setGame(EMPTY);
    setCurrent({ playerIdx: -1 });
    setStep("players");
  };

  const setupIndex = SETUP_STEPS.indexOf(step);
  const back = () => {
    if (setupIndex > 0) setStep(SETUP_STEPS[setupIndex - 1]);
    else if (step === "choose" || step === "question") setStep("wheel");
    else if (step === "wheel") setStep("prefs");
  };

  if (!hydrated) return <main className="screen" />;

  return (
    <main className="screen">
      <header className="topbar">
        {step === "players" ? (
          <Link href="/" className="btn btn--ghost btn--icon" aria-label="Home">
            ←
          </Link>
        ) : (
          <button className="btn btn--ghost btn--icon" onClick={back} aria-label="Back">
            ←
          </button>
        )}
        {setupIndex >= 0 ? (
          <div className="progress">
            <span style={{ width: `${((setupIndex + 1) / SETUP_STEPS.length) * 100}%` }} />
          </div>
        ) : (
          <>
            <span className="chip" style={{ display: "inline-flex", alignItems: "center", fontSize: "0.85rem" }}>
              {ENVIRONMENT_META[game.settings.environment].emoji} Round {game.rounds.filter((r) => r.outcome === "DONE").length + 1}
            </span>
            <div className="spacer" />
            <button className="btn btn--ghost" style={{ minHeight: 44, fontSize: "0.9rem" }} onClick={newGame}>
              New game
            </button>
          </>
        )}
      </header>

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          className="stack"
          style={{ flex: 1, gap: 20 }}
          initial={{ opacity: 0, x: 60, filter: "blur(8px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -60, filter: "blur(8px)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === "players" && <PlayersStep players={game.players} onChange={(players) => setGame((g) => ({ ...g, players }))} onNext={() => setStep("env")} />}
          {step === "env" && <EnvironmentStep settings={game.settings} onChange={(settings) => setGame((g) => ({ ...g, settings }))} onNext={() => setStep("prefs")} />}
          {step === "prefs" && <PreferencesStep settings={game.settings} onChange={(settings) => setGame((g) => ({ ...g, settings }))} onStart={() => setStep("wheel")} />}

          {step === "wheel" && (
            <div className="stack screen--center" style={{ flex: 1, gap: 32 }}>
              <div className="stack" style={{ gap: 6 }}>
                <p className="eyebrow">{lastPlayerId ? "Next victim" : "First victim"}</p>
                <h2 className="title">Tap to spin</h2>
              </div>
              <Wheel
                players={game.players}
                onSpinRequest={() => {
                  const idx = selectPlayerIndex(game.players, lastPlayerId, game.settings.fairTurns);
                  setCurrent({ playerIdx: idx });
                  return idx;
                }}
                onLanded={() => setTimeout(() => setStep("choose"), 700)}
              />
              <p className="muted" style={{ fontSize: "0.85rem" }}>
                {game.players.length} players · {game.rounds.length} turns played
              </p>
            </div>
          )}

          {step === "choose" && player && <ChooseScreen player={player} onChoose={(t) => drawQuestion(t)} />}

          {step === "question" && player && current.question && (
            <QuestionScreen player={player} question={current.question} onDone={() => finishRound("DONE")} onSkip={() => finishRound("SKIPPED")} />
          )}
        </motion.section>
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast row"
            initial={{ y: 80, opacity: 0, x: "-50%" }}
            animate={{ y: 0, opacity: 1, x: "-50%" }}
            exit={{ y: 80, opacity: 0, x: "-50%" }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          >
            <span style={{ flex: 1 }}>{toast.text}</span>
            {toast.action && (
              <button className="btn btn--yellow" style={{ minHeight: 40, fontSize: "0.9rem" }} onClick={toast.action.run}>
                {toast.action.label}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
