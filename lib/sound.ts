"use client";

// Tiny synthesized sounds — no audio files to load.

const MUTE_KEY = "ms:muted";
let ctx: AudioContext | null = null;

export function isMuted(): boolean {
  return typeof window !== "undefined" && localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(m: boolean) {
  localStorage.setItem(MUTE_KEY, m ? "1" : "0");
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || isMuted()) return null;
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

/** Splash: filtered noise burst + a falling bloop. */
export function playSplash() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;

  const len = Math.floor(a.sampleRate * 0.45);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const noise = a.createBufferSource();
  noise.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1800, t);
  filter.frequency.exponentialRampToValueAtTime(500, t + 0.4);
  filter.Q.value = 0.8;
  const ng = a.createGain();
  ng.gain.value = 0.35;
  noise.connect(filter).connect(ng).connect(a.destination);
  noise.start(t);

  const osc = a.createOscillator();
  const og = a.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(900, t);
  osc.frequency.exponentialRampToValueAtTime(180, t + 0.25);
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  osc.connect(og).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.32);
}
