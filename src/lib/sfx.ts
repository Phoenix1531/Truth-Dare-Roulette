"use client";

// Tiny synthesized sound kit — no audio files to download, works offline.

const MUTE_KEY = "tdr:muted";
let ctx: AudioContext | null = null;
let muted: boolean | null = null;

export function isMuted(): boolean {
  if (muted === null) {
    try {
      muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {}
}

function audio(): AudioContext | null {
  if (isMuted() || typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = "sine", volume = 0.15) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + start);
  gain.gain.setValueAtTime(volume, a.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + duration + 0.02);
}

export const sfx = {
  /** Wheel peg clack. */
  tick: () => tone(1400, 0, 0.03, "square", 0.05),
  /** Wheel stops on someone. */
  land: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, "triangle", 0.14)),
  /** Truth / Dare card picked. */
  pick: () => {
    tone(330, 0, 0.12, "triangle", 0.12);
    tone(660, 0.08, 0.18, "triangle", 0.12);
  },
  done: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.22, "sine", 0.14)),
  skip: () => tone(220, 0, 0.18, "sawtooth", 0.06),
  tap: () => tone(880, 0, 0.05, "sine", 0.08),
  timeUp: () => [0, 0.25, 0.5].forEach((t) => tone(988, t, 0.18, "square", 0.08)),
};
