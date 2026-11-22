"use client";

import { useEffect } from "react";

const COUNTED_KEY = "tdr:install-counted";

function platform(): "android" | "ios" | "desktop" | "other" {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) return "desktop";
  return "other";
}

/**
 * Counts each install once per device for the admin insights:
 *  - Android/desktop browsers fire `appinstalled`;
 *  - iPhone never does, so the first launch from the home screen counts instead.
 * The shared flag stops both paths counting the same device twice.
 */
export function InstallTracker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return; // keep local testing out of real stats

    const count = () => {
      try {
        if (localStorage.getItem(COUNTED_KEY)) return;
        localStorage.setItem(COUNTED_KEY, new Date().toISOString());
      } catch {
        return;
      }
      fetch("/api/metrics/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: platform() }),
        keepalive: true,
      }).catch(() => {});
    };

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) count();

    window.addEventListener("appinstalled", count);
    return () => window.removeEventListener("appinstalled", count);
  }, []);
  return null;
}
