import type { Difficulty, Environment, QuestionType } from "@/lib/questions/types";

export interface Player {
  id: string;
  name: string;
  color: string;
  face: string;
  turns: number;
}

export interface Round {
  playerId: string;
  type: QuestionType;
  questionId: string;
  outcome: "DONE" | "SKIPPED";
  at: number;
}

export interface GameSettings {
  environment: Environment;
  difficulties: Difficulty[];
  allowMature: boolean;
  uniqueQuestions: boolean;
  fairTurns: boolean;
}

export interface GameState {
  players: Player[];
  settings: GameSettings;
  rounds: Round[];
  seenQuestionIds: string[];
  /** Players removed mid-game who already took turns — kept so the end-game stats still count them. */
  formerPlayers?: Player[];
}

export const PLAYER_COLORS = ["#8b5cf6", "#ff4f8b", "#ffc93d", "#3b9cff", "#ff7a59", "#34d399", "#c084fc", "#22d3ee"];

export const PLAYER_FACES = ["😎", "🤪", "😜", "🥳", "🤠", "😇", "🤓", "😏", "🦊", "🐼", "🐸", "🦄", "🐯", "👽", "🤖", "🐵"];

export const DEFAULT_SETTINGS: GameSettings = {
  environment: "GENERAL",
  difficulties: ["EASY", "MEDIUM"],
  allowMature: false,
  uniqueQuestions: true,
  fairTurns: true,
};

export function createPlayer(name: string, index: number): Player {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
    face: PLAYER_FACES[Math.floor(Math.random() * PLAYER_FACES.length)],
    turns: 0,
  };
}

/**
 * Weighted random pick. With fair turns on, players who have had fewer turns
 * are much more likely to land, and the previous player can't land twice in a row.
 */
export function selectPlayerIndex(players: Player[], lastPlayerId: string | undefined, fair: boolean): number {
  if (players.length === 1) return 0;
  const minTurns = Math.min(...players.map((p) => p.turns));
  const weights = players.map((p) => {
    if (p.id === lastPlayerId) return 0;
    if (!fair) return 1;
    return Math.pow(0.25, p.turns - minTurns);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.findIndex((w) => w > 0);
}

const STORAGE_KEY = "tdr:game:v1";

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as GameState;
    // Saved data is user-editable; anything malformed starts a fresh game instead of crashing.
    const ok =
      Array.isArray(g?.players) &&
      g.players.every((p) => typeof p?.id === "string" && typeof p?.name === "string" && typeof p?.turns === "number") &&
      typeof g.settings === "object" &&
      Array.isArray(g.settings?.difficulties) &&
      Array.isArray(g.rounds) &&
      Array.isArray(g.seenQuestionIds);
    return ok ? g : null;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked — game still works in memory
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
