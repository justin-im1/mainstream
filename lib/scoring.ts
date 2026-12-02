// How your answer compares to everyone else's. There are no points and no right answers.
import { answerLabel, type Question } from "./questions";

export type Counts = Record<string, number>;

export type AnswerResult = {
  answer: string;
  counts: Counts;
  total: number;
  /** % of players (including you) who gave your answer, 0–100 */
  pct: number;
  /** Your answer is the most common answer (ties count) */
  isTop: boolean;
};

export function totalOf(counts: Counts): number {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}

export function compareAnswer(answer: string, counts: Counts): AnswerResult {
  const total = totalOf(counts);
  const mine = counts[answer] ?? 0;
  const max = Math.max(0, ...Object.values(counts));
  const pct = total > 0 ? Math.round((mine / total) * 100) : 0;
  return { answer, counts, total, pct, isTop: mine > 0 && mine === max };
}

/** Where an answer "lands" on the course, by how common it was. */
export type Surface = { key: "fairway" | "rough" | "sand" | "water"; name: string; emoji: string; color: string };

export const SURFACES: Record<Surface["key"], Surface> = {
  fairway: { key: "fairway", name: "Fairway", emoji: "⛳", color: "#8fd17f" },
  rough: { key: "rough", name: "Rough", emoji: "🌾", color: "#3f9150" },
  sand: { key: "sand", name: "Sand trap", emoji: "🏖️", color: "#ecd9a3" },
  water: { key: "water", name: "Water hazard", emoji: "🌊", color: "#5cb8de" },
};

type SurfaceInput = Pick<AnswerResult, "pct" | "isTop"> & { counts?: Counts; topPct?: number };

/**
 * Where an answer lands, relative to the most popular answer:
 * ⛳ fairway = the most common · 🌾 rough = close behind (60%+ as popular as the top answer)
 * 🏖️ sand = well behind · 🌊 water = rare (under 10% of everyone)
 */
export function surfaceFor(r: SurfaceInput): Surface {
  if (r.isTop) return SURFACES.fairway;
  if (r.pct < 10) return SURFACES.water;
  const total = r.counts ? totalOf(r.counts) : 0;
  const top = r.topPct ?? (r.counts && total ? Math.round((Math.max(...Object.values(r.counts)) / total) * 100) : 50);
  return top > 0 && r.pct / top >= 0.6 ? SURFACES.rough : SURFACES.sand;
}

export function answerEmoji(r: SurfaceInput): string {
  return surfaceFor(r).emoji;
}

/** The round's fun label, by how many of your answers were the most common one. */
export type Tier = {
  name: string;
  /** "a " for "You're a Water Hazard", "" for "You're Par for the Course" */
  article: "a " | "";
  line: string;
  mood: "idle" | "happy" | "ok" | "nervous" | "shook" | "cool";
};

export const TIERS: Tier[] = [
  { name: "Hole in One", article: "a ", line: "Nobody has ever played it like you.", mood: "cool" }, // 0 with the crowd
  { name: "Water Hazard", article: "a ", line: "Splash. You went your own way.", mood: "shook" }, // 1
  { name: "Sand Trapper", article: "a ", line: "You keep ending up somewhere weird.", mood: "nervous" }, // 2
  { name: "Weekend Golfer", article: "a ", line: "Normal, with the occasional slice.", mood: "ok" }, // 3
  { name: "Fairway Finder", article: "a ", line: "Straight down the middle, mostly.", mood: "happy" }, // 4
  { name: "Par for the Course", article: "", line: "Textbook. Totally expected.", mood: "idle" }, // 5
];

export function tierFor(withCrowd: number): Tier {
  return TIERS[Math.max(0, Math.min(TIERS.length - 1, withCrowd))];
}

/** For sliders: share of people strictly below / above your number. */
export function percentiles(r: AnswerResult): { below: number; above: number } {
  const mine = Number(r.answer);
  let below = 0;
  let above = 0;
  for (const [a, n] of Object.entries(r.counts)) {
    const v = Number(a);
    if (v < mine) below += n;
    else if (v > mine) above += n;
  }
  const t = r.total || 1;
  return { below: Math.round((below / t) * 100), above: Math.round((above / t) * 100) };
}

/** Most common answer(s), by label. */
export function modeAnswer(counts: Counts): string | null {
  let best: string | null = null;
  for (const [a, n] of Object.entries(counts)) if (best === null || n > counts[best]) best = a;
  return best;
}

/** Headline + one-liner for the reveal screen. */
export function revealCopy(q: Question, r: AnswerResult): { headline: string; sub: string } {
  if (r.total <= 1) return { headline: "First drop!", sub: "Nobody else has answered yet. Check back later." };
  const label = answerLabel(q, r.answer);

  if (q.kind === "slider") {
    const mode = modeAnswer(r.counts);
    const modeText = mode !== null ? answerLabel(q, mode) : label;
    if (r.isTop) return { headline: `${r.pct}% said ${label}`, sub: "That's the most common answer." };
    const { below, above } = percentiles(r);
    const words = q.compare ?? { more: "said more than", less: "said less than" };
    const line = below >= above ? `You ${words.more} ${below}% of people` : `You ${words.less} ${above}% of people`;
    return { headline: line, sub: `Most common: ${modeText}. ${r.pct}% said the same as you.` };
  }

  const said = label.length <= 14 ? `said “${label}”` : "said the same";
  if (r.isTop && r.pct >= 50) return { headline: `${r.pct}% ${said}`, sub: "You're with the majority." };
  if (r.isTop) return { headline: `${r.pct}% ${said}`, sub: "The most common answer, barely." };
  if (r.pct >= 25) return { headline: `${r.pct}% ${said}`, sub: "Not the majority, but plenty of company." };
  if (r.pct >= 10) return { headline: `Only ${r.pct}% ${said}`, sub: "You're in the minority on this one." };
  return { headline: `Only ${r.pct}% 💀`, sub: "Rare. Hardly anyone else said this." };
}

/** Below this many votes, the reveal shows an "early results" note. */
export const EARLY_RESULTS_THRESHOLD = 10;
