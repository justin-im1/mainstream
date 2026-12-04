"use client";

// When and whether the game makes a sound. The sounds themselves are drawn in ./synth.

import { getItem, setItem } from "./storage";
import * as synth from "./synth";

const MUTE_KEY = "ms:muted";
let ctx: AudioContext | null = null;
/** Where every sound plays into: the gentle output limit (see synth.master). */
let out: AudioNode | null = null;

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
    out ??= synth.master(ctx);
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Answering: a short, dry click. */
export function playTap() {
  const a = audio();
  if (a) synth.tap(a, out!, a.currentTime);
}

/** The crowd pouring in as the bands split (lasts `dur` seconds). */
export function playLaunch(dur?: number) {
  const a = audio();
  if (a) synth.launch(a, out!, a.currentTime, dur);
}

/** Your answer lands: a warm little pop. */
export function playLand() {
  const a = audio();
  if (a) synth.land(a, out!, a.currentTime);
}

/** Your role for the day: a two-note rising chime. */
export function playResult() {
  const a = audio();
  if (a) synth.result(a, out!, a.currentTime);
}

/** A short buzz, only once the player has interacted (otherwise browsers block it and log a warning). */
export function buzz(ms: number) {
  if (typeof navigator === "undefined") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  navigator.vibrate?.(ms);
}
