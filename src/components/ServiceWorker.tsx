"use client";

import { useEffect } from "react";

/**
 * Registers /sw.js so the game opens and plays offline. Production only: in dev it
 * removes any worker left over from a local production run, which would otherwise
 * keep serving cached pages over hot reload.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
      caches?.keys().then((keys) => keys.filter((k) => k.startsWith("tdr-")).forEach((k) => caches.delete(k)));
      return;
    }

    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
