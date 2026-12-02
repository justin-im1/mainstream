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

/** How common an answer was: with the crowd, in the minority, or rare. */
export type Level = { key: "crowd" | "minority" | "rare"; name: string; emoji: string };

export const LEVELS: Record<Level["key"], Level> = {
  crowd: { key: "crowd", name: "With the crowd", emoji: "🫂" },
  minority: { key: "minority", name: "In the minority", emoji: "🚶" },
  rare: { key: "rare", name: "Rare answer", emoji: "🦄" },
};

/** 🫂 the most common answer · 🚶 a smaller group · 🦄 rare (under 10% of everyone) */
export function levelFor(r: Pick<AnswerResult, "pct" | "isTop">): Level {
  if (r.isTop) return LEVELS.crowd;
  if (r.pct >= 10) return LEVELS.minority;
  return LEVELS.rare;
}

export function answerEmoji(r: Pick<AnswerResult, "pct" | "isTop">): string {
  return levelFor(r).emoji;
}

/** The round's role, by how many of your answers were the most common one. */
export type Tier = {
  name: string;
  /** "an NPC", "a Plot Twist", "the Final Boss" */
  article: "a " | "an " | "the ";
  line: string;
  mood: "idle" | "happy" | "ok" | "nervous" | "shook" | "cool" | "npc" | "sly" | "boss";
};

export const TIERS: Tier[] = [
  { name: "Final Boss", article: "the ", line: "Nobody is ready for you.", mood: "boss" }, // 0 with the crowd
  { name: "Main Character", article: "the ", line: "The camera follows you.", mood: "cool" }, // 1
  { name: "Plot Twist", article: "a ", line: "Nobody saw your answers coming.", mood: "sly" }, // 2
  { name: "Side Character", article: "a ", line: "Strong supporting role energy.", mood: "happy" }, // 3
  { name: "Background Extra", article: "a ", line: "You'd blend into any crowd scene.", mood: "idle" }, // 4
  { name: "NPC", article: "an ", line: "Default settings. No notes.", mood: "npc" }, // 5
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
