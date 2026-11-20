"use client";

import { useEffect, useState } from "react";
import { SEED_QUESTIONS } from "@/data/seed-questions";
import type { Question } from "./types";

const CACHE_KEY = "tdr:questions:v1";

/**
 * Approved question library: bundled seed → cached copy → fresh API copy.
 * The game is always playable offline thanks to the first two layers.
 */
export function useQuestionPool(): { pool: Question[]; source: "seed" | "cache" | "live" } {
  const [state, setState] = useState<{ pool: Question[]; source: "seed" | "cache" | "live" }>({
    pool: SEED_QUESTIONS,
    source: "seed",
  });

  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        // The cache is user-editable: keep only well-formed questions, ignore it if none are.
        const parsed: unknown = JSON.parse(cached);
        const pool = Array.isArray(parsed)
          ? (parsed as Question[]).filter(
              (q) => typeof q?.id === "string" && typeof q?.content === "string" && (q.type === "TRUTH" || q.type === "DARE") && Array.isArray(q.environments),
            )
          : [];
        if (pool.length > 0) setState({ pool, source: "cache" });
      }
    } catch {}

    fetch("/api/questions")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { questions: Question[] }) => {
        if (!data.questions?.length) return;
        setState({ pool: data.questions, source: "live" });
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(data.questions));
        } catch {}
      })
      .catch(() => {
        // offline or no database — keep seed/cache
      });
  }, []);

  return state;
}
