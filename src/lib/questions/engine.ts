import type { Difficulty, Environment, Question, QuestionType, Rating } from "./types";

export interface QuestionFilters {
  environment: Environment;
  difficulties: Difficulty[];
  allowMature: boolean;
  playerCount: number;
}

/** Truths are shared across environments; dares must fit where the group is. */
export function matchesFilters(q: Question, type: QuestionType, f: QuestionFilters): boolean {
  if (q.type !== type) return false;
  if (!f.difficulties.includes(q.difficulty)) return false;
  if (!f.allowMature && q.rating === ("MATURE" satisfies Rating)) return false;
  if (q.minPlayers > f.playerCount) return false;
  if (type === "DARE") {
    return q.environments.includes(f.environment) || q.environments.includes("GENERAL");
  }
  return true;
}

export type PickResult =
  | { kind: "ok"; question: Question }
  | { kind: "exhausted"; poolSize: number }
  | { kind: "empty" };

/**
 * Picks a question the session hasn't seen. Environment-specific dares are
 * favoured over generic ones so the context actually shows up in play.
 */
export function pickQuestion(
  pool: Question[],
  type: QuestionType,
  filters: QuestionFilters,
  seen: ReadonlySet<string>,
  unique: boolean,
): PickResult {
  const eligible = pool.filter((q) => matchesFilters(q, type, filters));
  if (eligible.length === 0) return { kind: "empty" };

  const fresh = unique ? eligible.filter((q) => !seen.has(q.id)) : eligible;
  if (fresh.length === 0) return { kind: "exhausted", poolSize: eligible.length };

  if (type === "DARE" && filters.environment !== "GENERAL") {
    const specific = fresh.filter((q) => q.environments.includes(filters.environment));
    if (specific.length > 0 && Math.random() < 0.7) {
      return { kind: "ok", question: randomItem(specific) };
    }
  }
  return { kind: "ok", question: randomItem(fresh) };
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
