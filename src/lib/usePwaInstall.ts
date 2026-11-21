"use client";

import { useCallback, useEffect, useState } from "react";

/** Chrome/Edge/Android fire this before showing their own install prompt. Not in TS's DOM lib. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export type InstallMode = "prompt" | "ios" | "none";

/**
 * How this browser can install the app:
 *  - "prompt": we hold the browser's install prompt and can show it on a tap
 *  - "ios":    iPhone/iPad Safari, which only installs via Share → Add to Home Screen
 *  - "none":   already installed, or a browser that can't install web apps
 */
export function usePwaInstall(): { mode: InstallMode; install: () => Promise<void> } {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<InstallMode>("none");

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIos) setMode("ios");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode("prompt");
    };
    const onInstalled = () => {
      setDeferred(null);
      setMode("none");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    // A prompt can only be used once; Chrome fires beforeinstallprompt again if it's still installable.
    setDeferred(null);
    if (outcome === "accepted") setMode("none");
  }, [deferred]);

  return { mode, install };
}
