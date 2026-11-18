import type { Document, IndexDescription } from "mongodb";
import {
  CATEGORIES,
  DIFFICULTIES,
  ENVIRONMENTS,
  QUESTION_TYPES,
  RATINGS,
  SOURCES,
  STATUSES,
  TARGETS,
  type Question,
} from "@/lib/questions/types";

/**
 * Stored shape of a question. Differs from the API `Question` by using
 * `_id`/Dates and carrying server-only fields (hash, moderation, stats).
 */
export type QuestionDoc = Omit<Question, "id" | "createdAt"> & {
  /** Stable id for curated seed questions so re-seeding upserts instead of duplicating. */
  seedId?: string;
  /** sha256 of normalised content — unique, blocks duplicate submissions. */
  contentHash: string;
  moderation?: { reviewedAt: Date; reviewedBy: string; note?: string };
  stats: { shown: number; completed: number; skipped: number };
  createdAt: Date;
  updatedAt: Date;
};

const str = (values: readonly string[]) => ({ bsonType: "string", enum: [...values] });
const counter = { bsonType: ["int", "long"], minimum: 0 };

/** Enforced by MongoDB on every insert/update, so bad data can't sneak in from scripts or the shell. */
export const questionValidator: Document = {
  $jsonSchema: {
    bsonType: "object",
    required: [
      "content",
      "type",
      "category",
      "tags",
      "difficulty",
      "rating",
      "language",
      "environments",
      "target",
      "minPlayers",
      "status",
      "source",
      "contentHash",
      "stats",
      "createdAt",
      "updatedAt",
    ],
    properties: {
      seedId: { bsonType: "string" },
      content: { bsonType: "string", minLength: 10, maxLength: 280 },
      type: str(QUESTION_TYPES),
      category: str(CATEGORIES),
      tags: { bsonType: "array", maxItems: 8, items: { bsonType: "string" } },
      difficulty: str(DIFFICULTIES),
      rating: str(RATINGS),
      language: { bsonType: "string", minLength: 2, maxLength: 10 },
      environments: { bsonType: "array", minItems: 1, uniqueItems: true, items: str(ENVIRONMENTS) },
      target: str(TARGETS),
      minPlayers: { bsonType: ["int", "long"], minimum: 2, maximum: 20 },
      dare: {
        bsonType: "object",
        required: ["durationSec", "physical", "loud", "needsPhone", "needsProps"],
        properties: {
          durationSec: { bsonType: ["int", "null"], minimum: 5, maximum: 600 },
          physical: { bsonType: "bool" },
          loud: { bsonType: "bool" },
          needsPhone: { bsonType: "bool" },
          needsProps: { bsonType: "bool" },
        },
      },
      status: str(STATUSES),
      source: str(SOURCES),
      contentHash: { bsonType: "string", minLength: 64, maxLength: 64 },
      moderation: {
        bsonType: "object",
        required: ["reviewedAt", "reviewedBy"],
        properties: {
          reviewedAt: { bsonType: "date" },
          reviewedBy: { bsonType: "string" },
          note: { bsonType: "string", maxLength: 500 },
        },
      },
      stats: {
        bsonType: "object",
        required: ["shown", "completed", "skipped"],
        properties: { shown: counter, completed: counter, skipped: counter },
      },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
    // Dares must describe their requirements; truths must not.
    oneOf: [
      { properties: { type: { enum: ["DARE"] } }, required: ["dare"] },
      { properties: { type: { enum: ["TRUTH"] } }, not: { required: ["dare"] } },
    ],
  },
};

export const questionIndexes: IndexDescription[] = [
  // Main game query: approved questions of a type, narrowed by player preferences.
  { name: "play_lookup", key: { status: 1, type: 1, language: 1, rating: 1, difficulty: 1 } },
  // Multikey — dare filtering by venue.
  { name: "by_environment", key: { environments: 1, status: 1, type: 1 } },
  // Moderation queue, newest first.
  { name: "moderation_queue", key: { status: 1, createdAt: -1 } },
  { name: "by_tag", key: { tags: 1 } },
  { name: "unique_content", key: { contentHash: 1 }, unique: true },
  { name: "unique_seed", key: { seedId: 1 }, unique: true, partialFilterExpression: { seedId: { $exists: true } } },
];
