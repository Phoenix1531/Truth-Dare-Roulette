import { z } from "zod";

export const QUESTION_TYPES = ["TRUTH", "DARE"] as const;
export const DIFFICULTIES = ["EASY", "MEDIUM", "EXTREME"] as const;
export const RATINGS = ["GENERAL", "MATURE"] as const;
export const CATEGORIES = ["FUNNY", "AWKWARD", "DEEP", "ROMANTIC", "CREATIVE", "PHYSICAL", "SOCIAL"] as const;
export const ENVIRONMENTS = [
  "RESTAURANT",
  "HOSTEL",
  "OUTDOOR",
  "CLASSROOM",
  "OFFICE",
  "INDOOR",
  "BEACH",
  "ROAD_TRIP",
  "GENERAL",
] as const;
/** Who the question pulls in: just the player, one other player, or the whole group. */
export const TARGETS = ["SELF", "PLAYER", "GROUP"] as const;
export const STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const SOURCES = ["ADMIN", "COMMUNITY"] as const;
export const LANGUAGES = ["en", "hi", "ta"] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type Rating = (typeof RATINGS)[number];
export type Category = (typeof CATEGORIES)[number];
export type Environment = (typeof ENVIRONMENTS)[number];
export type Target = (typeof TARGETS)[number];
export type Status = (typeof STATUSES)[number];
export type Source = (typeof SOURCES)[number];

/** Practical constraints that only matter for dares — used to fit a dare to the venue. */
export interface DareRequirements {
  /** Time limit shown as a countdown; null = no timer. */
  durationSec: number | null;
  /** Needs the player to move around / exert themselves. */
  physical: boolean;
  /** Involves shouting, singing or other noise bystanders will notice. */
  loud: boolean;
  /** Player needs their own phone (texting, photos, social media). */
  needsPhone: boolean;
  /** Needs objects beyond what people normally carry. */
  needsProps: boolean;
}

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  category: Category;
  tags: string[];
  difficulty: Difficulty;
  rating: Rating;
  language: string;
  /** Where it fits. Mostly meaningful for dares; truths are usually ["GENERAL"]. */
  environments: Environment[];
  target: Target;
  minPlayers: number;
  /** Present only when type === "DARE". */
  dare?: DareRequirements;
  status: Status;
  source: Source;
  createdAt: string;
}

export const ENVIRONMENT_META: Record<Environment, { label: string; emoji: string; blurb: string }> = {
  RESTAURANT: { label: "Restaurant / Cafe", emoji: "🍽️", blurb: "Subtle, socially appropriate" },
  HOSTEL: { label: "Hostel / Bedroom", emoji: "🛏️", blurb: "Funny, embarrassing, personal" },
  OUTDOOR: { label: "Outdoor / Trekking", emoji: "🏕️", blurb: "Physical and adventurous" },
  CLASSROOM: { label: "Classroom / College", emoji: "🎓", blurb: "Creative and harmless" },
  OFFICE: { label: "Office / Workplace", emoji: "💼", blurb: "Polite and low-key" },
  BEACH: { label: "Beach / Pool", emoji: "🏖️", blurb: "Sunny, splashy, active" },
  INDOOR: { label: "Hotel / Indoor party", emoji: "🎉", blurb: "Social and expressive" },
  ROAD_TRIP: { label: "Road Trip", emoji: "🚐", blurb: "Verbal and musical" },
  GENERAL: { label: "Anywhere", emoji: "🌍", blurb: "Works everywhere" },
};

/**
 * Strips control characters, zero-width characters and bidi overrides, which can
 * hide text or make a submission display differently from what it says, and
 * collapses runs of whitespace.
 */
const cleanText = (s: string) =>
  s
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const dareSchema = z.object({
  durationSec: z.number().int().min(5).max(600).nullable().default(null),
  physical: z.boolean().default(false),
  loud: z.boolean().default(false),
  needsPhone: z.boolean().default(false),
  needsProps: z.boolean().default(false),
});

export const submissionSchema = z
  .object({
    content: z
      .string()
      .max(2000, "Keep it under 280 characters")
      .transform(cleanText)
      .pipe(z.string().min(10, "Too short").max(280, "Keep it under 280 characters")),
    type: z.enum(QUESTION_TYPES),
    category: z.enum(CATEGORIES),
    difficulty: z.enum(DIFFICULTIES),
    environments: z.array(z.enum(ENVIRONMENTS)).min(1).max(ENVIRONMENTS.length),
    rating: z.enum(RATINGS),
    language: z.enum(LANGUAGES).default("en"),
    tags: z.array(z.string().max(100).transform((t) => cleanText(t).toLowerCase()).pipe(z.string().min(2).max(24))).max(8).default([]),
    target: z.enum(TARGETS).default("SELF"),
    minPlayers: z.number().int().min(2).max(20).default(2),
    dare: dareSchema.optional(),
  })
  .transform((s) => ({
    ...s,
    environments: [...new Set(s.environments)],
    tags: [...new Set(s.tags)],
    // Dares always carry requirements; truths never do.
    dare: s.type === "DARE" ? dareSchema.parse(s.dare ?? {}) : undefined,
  }));

export type Submission = z.input<typeof submissionSchema>;
export type ValidSubmission = z.output<typeof submissionSchema>;
