import { TOTAL_ROUNDS } from "./questions";

/** Round #1 goes live at midnight (in TIMEZONE) on this date. Override with NEXT_PUBLIC_LAUNCH_DATE. */
export const LAUNCH_DATE = process.env.NEXT_PUBLIC_LAUNCH_DATE || "2026-12-02";
/** Everyone shares one midnight. Override with NEXT_PUBLIC_TIMEZONE. */
export const TIMEZONE = process.env.NEXT_PUBLIC_TIMEZONE || "America/New_York";

/** Today's date as YYYY-MM-DD in the game's timezone. */
export function todayInZone(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function dayNumber(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export type GamePhase =
  | { phase: "before"; daysUntil: number }
  | { phase: "live"; round: number }
  | { phase: "over" };

/** Which round is live right now. */
export function currentPhase(now: Date = new Date()): GamePhase {
  const diff = dayNumber(todayInZone(now)) - dayNumber(LAUNCH_DATE);
  if (diff < 0) return { phase: "before", daysUntil: -diff };
  if (diff >= TOTAL_ROUNDS) return { phase: "over" };
  return { phase: "live", round: diff + 1 };
}

/** The most recent round whose results are final (yesterday's), or null. */
export function lastFinishedRound(now: Date = new Date()): number | null {
  const p = currentPhase(now);
  if (p.phase === "over") return TOTAL_ROUNDS;
  if (p.phase === "live" && p.round > 1) return p.round - 1;
  return null;
}

/** Rounds whose questions are public (live or finished). */
export function isRoundPublic(round: number, now: Date = new Date()): boolean {
  const p = currentPhase(now);
  if (p.phase === "over") return round >= 1 && round <= TOTAL_ROUNDS;
  if (p.phase === "live") return round >= 1 && round <= p.round;
  return false;
}
