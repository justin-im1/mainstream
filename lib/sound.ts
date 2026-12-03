"use client";

// Tiny synthesized sounds — no audio files to load.

import { getItem, setItem } from "./storage";

const MUTE_KEY = "ms:muted";
let ctx: AudioContext | null = null;

export function isMuted(): boolean {
  return getItem(MUTE_KEY) === "1";
}

export function setMuted(m: boolean) {
  setItem(MUTE_KEY, m ? "1" : "0");
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || isMuted()) return null;
  // browsers only allow sound after the player has tapped something on this page
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  try {
    ctx ??= new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Short water "bloop" for taps. */
export function playTap() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(900, t + 0.08);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.16);
}

/** The crowd pouring in: a soft, rising hush of filtered noise. */
export function playLaunch() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const len = Math.floor(a.sampleRate * 1.1);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = a.createBufferSource();
  noise.buffer = buf;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(900, t);
  bp.frequency.exponentialRampToValueAtTime(2600, t + 0.9);
  bp.Q.value = 0.7;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
  noise.connect(bp).connect(g).connect(a.destination);
  noise.start(t);
}

/** Your dot lands: a warm little pop. */
export function playLand() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(740, t);
  o.frequency.exponentialRampToValueAtTime(380, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.2);

  const o2 = a.createOscillator();
  const g2 = a.createGain();
  o2.type = "triangle";
  o2.frequency.setValueAtTime(1480, t + 0.05);
  g2.gain.setValueAtTime(0.0001, t + 0.05);
  g2.gain.exponentialRampToValueAtTime(0.06, t + 0.056);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o2.connect(g2).connect(a.destination);
  o2.start(t + 0.05);
  o2.stop(t + 0.18);
}

/** A short buzz, only once the player has interacted (otherwise browsers block it and log a warning). */
export function buzz(ms: number) {
  if (typeof navigator === "undefined") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  navigator.vibrate?.(ms);
}
