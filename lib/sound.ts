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

/** Tee shot: a crisp "thwack" (short bright noise burst + woody knock). */
export function playSplash() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;

  const len = Math.floor(a.sampleRate * 0.12);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const noise = a.createBufferSource();
  noise.buffer = buf;
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1400;
  const ng = a.createGain();
  ng.gain.value = 0.5;
  noise.connect(hp).connect(ng).connect(a.destination);
  noise.start(t);

  const osc = a.createOscillator();
  const og = a.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(420, t);
  osc.frequency.exponentialRampToValueAtTime(160, t + 0.08);
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.3, t + 0.005);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(og).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.14);
}

/** Ball drops in the cup: a hollow "plunk" and a little rattle. */
export function playCup() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const hit = (at: number, freq: number, vol: number) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t + at);
    o.frequency.exponentialRampToValueAtTime(freq * 0.7, t + at + 0.09);
    g.gain.setValueAtTime(0.0001, t + at);
    g.gain.exponentialRampToValueAtTime(vol, t + at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.1);
    o.connect(g).connect(a.destination);
    o.start(t + at);
    o.stop(t + at + 0.12);
  };
  hit(0, 330, 0.28);
  hit(0.09, 520, 0.12);
  hit(0.15, 480, 0.08);
  hit(0.19, 500, 0.05);
}
