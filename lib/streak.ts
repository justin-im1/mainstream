"use client";

import { getProgress } from "./client-store";
import { QUESTIONS_PER_ROUND } from "./questions";
import { TIMEZONE } from "./schedule";

export function isRoundComplete(round: number): boolean {
  return Object.keys(getProgress(round)).length >= QUESTIONS_PER_ROUND;
}

/** Consecutive completed rounds, ending today (or yesterday if today isn't finished yet). */
export function streak(currentRound: number): number {
  let r = isRoundComplete(currentRound) ? currentRound : currentRound - 1;
  let n = 0;
  while (r >= 1 && isRoundComplete(r)) {
    n++;
    r--;
  }
  return n;
}

/** Seconds until the next midnight in the game's timezone. */
export function secondsToMidnight(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const elapsed = get("hour") * 3600 + get("minute") * 60 + get("second");
  return Math.max(0, 86400 - elapsed);
}

export function formatCountdown(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, "0")).join(":");
}
