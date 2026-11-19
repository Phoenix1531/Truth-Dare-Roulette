"use client";

import { MotionConfig } from "framer-motion";

/** Makes framer-motion honour the OS "reduce motion" setting (CSS already does via the global media query). */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
