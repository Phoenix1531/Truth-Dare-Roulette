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
  "INDOOR",
  "ROAD_TRIP",
  "GENERAL",
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type Rating = (typeof RATINGS)[number];
export type Category = (typeof CATEGORIES)[number];
export type Environment = (typeof ENVIRONMENTS)[number];

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  category: Category;
  difficulty: Difficulty;
  environments: Environment[];
  rating: Rating;
  language: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  source: "ADMIN" | "COMMUNITY";
  createdAt: string;
}

export const ENVIRONMENT_META: Record<Environment, { label: string; emoji: string; blurb: string }> = {
  RESTAURANT: { label: "Restaurant / Cafe", emoji: "🍽️", blurb: "Subtle, socially appropriate" },
  HOSTEL: { label: "Hostel / Bedroom", emoji: "🛏️", blurb: "Funny, embarrassing, personal" },
  OUTDOOR: { label: "Outdoor / Trekking", emoji: "🏕️", blurb: "Physical and adventurous" },
  CLASSROOM: { label: "Classroom / College", emoji: "🎓", blurb: "Creative and harmless" },
  INDOOR: { label: "Hotel / Indoor party", emoji: "🎉", blurb: "Social and expressive" },
  ROAD_TRIP: { label: "Road Trip", emoji: "🚐", blurb: "Verbal and musical" },
  GENERAL: { label: "Anywhere", emoji: "🌍", blurb: "Works everywhere" },
};

export const submissionSchema = z.object({
  content: z.string().trim().min(10, "Too short").max(280, "Keep it under 280 characters"),
  type: z.enum(QUESTION_TYPES),
  category: z.enum(CATEGORIES),
  difficulty: z.enum(DIFFICULTIES),
  environments: z.array(z.enum(ENVIRONMENTS)).min(1),
  rating: z.enum(RATINGS),
  language: z.string().trim().min(2).max(10).default("en"),
});

export type Submission = z.infer<typeof submissionSchema>;
