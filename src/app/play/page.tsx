"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wheel } from "@/components/Wheel";
import { EnvironmentStep, PlayersStep, PreferencesStep } from "@/components/play/SetupSteps";
import { EndGameScreen, QuestionScreen, RecapScreen, TurnScreen, type FinalScores } from "@/components/play/GameScreens";
import { GameMenu } from "@/components/play/GameMenu";
import { ArrowLeft, Menu, Trophy, Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted } from "@/lib/sfx";
import { Logo } from "@/components/Brand";
import { EnvironmentArt, StringLights } from "@/components/art";
import { DEFAULT_SETTINGS, clearGame, loadGame, saveGame, selectPlayerIndex, type GameState, type Player, type Round } from "@/lib/game/engine";
import { pickQuestion } from "@/lib/questions/engine";
import { useQuestionPool } from "@/lib/questions/useQuestionPool";
import { ENVIRONMENT_META, type Question, type QuestionType } from "@/lib/questions/types";

type Step = "players" | "env" | "prefs" | "wheel" | "turn" | "question" | "recap" | "end";
const SETUP_STEPS: Step[] = ["players", "env", "prefs"];
/** "Another" swaps allowed per turn, so a player can't dodge forever. */
const MAX_SWAPS = 3;

const EMPTY: GameState = { players: [], settings: DEFAULT_SETTINGS, rounds: [], seenQuestionIds: [] };

export default function PlayPage() {
  const { pool } = useQuestionPool();
  const [game, setGame] = useState<GameState>(EMPTY);
  const [step, setStep] = useState<Step>("players");
  const [hydrated, setHydrated] = useState(false);
  // Track the player by id, not list position, so mid-game roster edits can't hand the turn to someone else.
  const [current, setCurrent] = useState<{ playerId?: string; question?: Question; swaps?: number }>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [finalScores, setFinalScores] = useState<FinalScores | null>(null);
  const [toast, setToast] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    const saved = loadGame();
    if (saved && saved.players.length >= 2) {
      setGame(saved);
      setStep("wheel");
    }
    setMutedState(isMuted());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (game.players.length === 0) clearGame();
    else saveGame(game);
  }, [game, hydrated]);

  const showToast = (text: string, action?: { label: string; run: () => void }) => {
    clearTimeout(toastTimer.current);
    setToast({ text, action });
    toastTimer.current = setTimeout(() => setToast(null), action ? 6000 : 2800);
  };

  const player = game.players.find((p) => p.id === current.playerId);
  const lastPlayerId = game.rounds.at(-1)?.playerId;
  const lastPlayer = game.players.find((p) => p.id === lastPlayerId);
  const roundNo = game.rounds.filter((r) => r.outcome === "DONE").length + 1;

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
      showToast("No questions match these settings. Try another difficulty.");
    }
  };

  const finishRound = (outcome: Round["outcome"]) => {
    if (!player || !current.question) return;
    const round: Round = { playerId: player.id, type: current.question.type, questionId: current.question.id, outcome, at: Date.now() };
    setGame((g) => ({
      ...g,
      rounds: [...g.rounds, round],
      // A skip still uses up the turn, so fair turns doesn't keep landing on whoever skips.
      players: g.players.map((p) => (p.id === player.id ? { ...p, turns: p.turns + 1 } : p)),
    }));
    // Straight back to the wheel — the round recap is one tap away in the header.
    setCurrent({});
    setStep("wheel");
    showToast(outcome === "DONE" ? `${player.face ?? "🎉"} Nice one, ${player.name}!` : `⤼ ${player.name} passed`);
  };

  /** Swap for a different question; the rejected one stays in history so it won't come back. */
  const another = () => {
    if (!current.question || (current.swaps ?? 0) >= MAX_SWAPS) return;
    setCurrent((c) => ({ ...c, swaps: (c.swaps ?? 0) + 1 }));
    drawQuestion(current.question.type);
  };

  const newGame = () => {
    clearGame();
    setGame(EMPTY);
    setCurrent({});
    setFinalScores(null);
    setStep("players");
  };

  /** Snapshot the scores for the end card, then wipe the saved game right away. */
  const endGame = () => {
    const played = new Set(game.rounds.map((r) => r.playerId));
    setFinalScores({ players: [...game.players, ...(game.formerPlayers ?? []).filter((p) => played.has(p.id))], rounds: game.rounds });
    clearGame();
    setGame(EMPTY);
    setCurrent({});
    setMenuOpen(false);
    setStep("end");
  };

  const updatePlayers = (players: Player[]) => {
    setGame((g) => {
      const removed = g.players.filter((p) => !players.some((q) => q.id === p.id));
      const formerPlayers = [...(g.formerPlayers ?? []).filter((p) => !players.some((q) => q.id === p.id)), ...removed];
      return { ...g, players, formerPlayers };
    });
    // The player whose turn it is was removed: abandon that turn.
    if (current.playerId && !players.some((p) => p.id === current.playerId)) {
      setCurrent({});
      if (step === "turn" || step === "question") setStep("wheel");
    }
  };

  const setupIndex = SETUP_STEPS.indexOf(step);
  const back = () => {
    if (setupIndex > 0) setStep(SETUP_STEPS[setupIndex - 1]);
    else if (step === "turn" || step === "question" || step === "recap") setStep("wheel");
    else if (step === "wheel") setStep("prefs");
  };

  if (!hydrated) return <main className="screen" />;

  return (
    <main className="screen">
      <div className={`mood ${step === "question" && current.question ? `mood--${current.question.type.toLowerCase()}` : ""}`} aria-hidden />
      {setupIndex < 0 && (
        <div className="lights-top" aria-hidden>
          <StringLights />
        </div>
      )}
      {setupIndex >= 0 ? (
        <header className="topbar">
          {step === "players" ? (
            <Link href="/" className="icon-btn" aria-label="Home">
              <ArrowLeft size={20} strokeWidth={2.6} aria-hidden />
            </Link>
          ) : (
            <button className="icon-btn" onClick={back} aria-label="Back">
              <ArrowLeft size={20} strokeWidth={2.6} aria-hidden />
            </button>
          )}
          <div
            className="progress"
            role="progressbar"
            aria-label="Game setup"
            aria-valuemin={1}
            aria-valuemax={SETUP_STEPS.length}
            aria-valuenow={setupIndex + 1}
            aria-valuetext={`Step ${setupIndex + 1} of ${SETUP_STEPS.length}`}
          >
            {SETUP_STEPS.map((s, i) => (
              <span key={s} className={i <= setupIndex ? "on" : undefined} />
            ))}
          </div>
          <span className="step-count" aria-hidden>
            {setupIndex + 1}/{SETUP_STEPS.length}
          </span>
        </header>
      ) : (
        <header className="game-header game-header--wide">
          <div className="header-actions" style={{ justifyContent: "flex-start" }}>
            {step === "end" ? (
              <Link href="/" className="icon-btn" aria-label="Home">
                <ArrowLeft size={20} strokeWidth={2.6} aria-hidden />
              </Link>
            ) : (
              <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Game menu: players, place, rules, end game" aria-haspopup="dialog">
                <Menu size={22} strokeWidth={2.6} aria-hidden />
              </button>
            )}
          </div>
          <Logo size="sm" />
          <div className="header-actions">
            <button
              className="icon-btn"
              onClick={() => {
                setMuted(!muted);
                setMutedState(!muted);
              }}
              aria-label={muted ? "Unmute sounds" : "Mute sounds"}
            >
              {muted ? <VolumeX size={20} strokeWidth={2.4} aria-hidden /> : <Volume2 size={20} strokeWidth={2.4} aria-hidden />}
            </button>
            {step !== "end" && (
              <button className="icon-btn" onClick={() => setStep(step === "recap" ? "wheel" : "recap")} aria-label="Scoreboard" aria-pressed={step === "recap"}>
                <Trophy size={20} strokeWidth={2.4} aria-hidden />
              </button>
            )}
          </div>
        </header>
      )}

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          className="stack"
          style={{ flex: 1, gap: 20 }}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === "players" && <PlayersStep players={game.players} onChange={(players) => setGame((g) => ({ ...g, players }))} onNext={() => setStep("env")} />}
          {step === "env" && <EnvironmentStep settings={game.settings} onChange={(settings) => setGame((g) => ({ ...g, settings }))} onNext={() => setStep("prefs")} />}
          {step === "prefs" && <PreferencesStep settings={game.settings} onChange={(settings) => setGame((g) => ({ ...g, settings }))} onStart={() => setStep("wheel")} />}

          {step === "wheel" && (
            <div className="stack" style={{ flex: 1, gap: 28, alignItems: "center" }}>
              <span className="pill">
                <EnvironmentArt env={game.settings.environment} size={22} /> {ENVIRONMENT_META[game.settings.environment].label} · Round {roundNo}
              </span>
              <div style={{ flex: 1, display: "grid", placeItems: "center", width: "100%" }}>
                <Wheel
                  players={game.players}
                  onSpinRequest={() => {
                    const idx = selectPlayerIndex(game.players, lastPlayerId, game.settings.fairTurns);
                    setCurrent({ playerId: game.players[idx].id });
                    return idx;
                  }}
                  onLanded={() => setTimeout(() => setStep("turn"), 700)}
                />
              </div>
              <div className="status-bar" style={{ width: "100%" }}>
                <span>{lastPlayer ? <>✅ Played: {lastPlayer.name}</> : "🎡 Tap SPIN to start"}</span>
                <span style={{ color: "var(--text-dim)" }}>Next: ?</span>
              </div>
            </div>
          )}

          {step === "turn" && player && <TurnScreen player={player} onChoose={(t) => drawQuestion(t)} />}

          {step === "question" && player && current.question && (
            <QuestionScreen
              player={player}
              question={current.question}
              onDone={() => finishRound("DONE")}
              onSkip={() => finishRound("SKIPPED")}
              onAnother={another}
              swapsLeft={MAX_SWAPS - (current.swaps ?? 0)}
            />
          )}

          {step === "recap" && (
            <RecapScreen
              players={game.players}
              rounds={game.rounds}
              lastPlayerId={lastPlayerId}
              onNext={() => {
                setCurrent({});
                setStep("wheel");
              }}
              onNewGame={() => setMenuOpen(true)}
            />
          )}

          {step === "end" && finalScores && <EndGameScreen scores={finalScores} onNewGame={newGame} />}
        </motion.section>
      </AnimatePresence>

      <GameMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        players={game.players}
        settings={game.settings}
        onPlayersChange={updatePlayers}
        onSettingsChange={(settings) => setGame((g) => ({ ...g, settings }))}
        onEndGame={endGame}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast row"
            role="status"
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
