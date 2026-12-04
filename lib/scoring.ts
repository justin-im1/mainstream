// How your answer compares to everyone else’s. There are no points and no right answers.
import { CHOICE_TAKES, SLIDER_TAKES } from "./takes";
import { answerLabel, type Question } from "./questions";
import { binCounts, binFor } from "./bins";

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

/**
 * How your answer compares. For sliders, pass the question: you're compared by range
 * ("6–10 min"), not exact number, since almost every exact number is "rare".
 */
export function compareAnswer(answer: string, counts: Counts, question?: Question): AnswerResult {
  const total = totalOf(counts);
  let mine = counts[answer] ?? 0;
  let max = Math.max(0, ...Object.values(counts));
  if (question?.kind === "slider") {
    const groups = binCounts(question, counts);
    const yours = binFor(question, Number(answer));
    mine = groups.find((g) => g.bin === yours || g.bin.label === yours.label)?.count ?? 0;
    max = Math.max(0, ...groups.map((g) => g.count));
  }
  // never show "0%" for an answer someone actually gave (100% is fine: everyone said it)
  const pct = total > 0 && mine > 0 ? Math.max(1, Math.round((mine / total) * 100)) : 0;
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

/** The round’s role, by how many of your answers were the most common one. */
export type Tier = {
  name: string;
  /** "a Mainstream Icon", "a Plot Twist", "the Final Boss" */
  article: "a " | "an " | "the ";
  line: string;
};

export const TIERS: Tier[] = [
  { name: "Final Boss", article: "the ", line: "Nobody is ready for you." }, // 0 with the crowd
  { name: "Main Character", article: "the ", line: "The camera follows you." }, // 1
  { name: "Plot Twist", article: "a ", line: "Normal enough to be suspicious." }, // 2
  { name: "Side Character", article: "a ", line: "The friend in everyone’s photo dump." }, // 3
  { name: "Background Extra", article: "a ", line: "You’d blend into any crowd scene." }, // 4
  { name: "Mainstream Icon", article: "a ", line: "You are the crowd." }, // 5
];

export function tierFor(withCrowd: number): Tier {
  return TIERS[Math.max(0, Math.min(TIERS.length - 1, withCrowd))];
}

/** For sliders: share of people strictly below / above your number. */
export function percentiles(r: AnswerResult, q?: Question): { below: number; above: number } {
  const mine = Number(r.answer);
  // for sliders, compare by range so the sentence matches the chart: everyone in ranges above yours, and below
  const bin = q?.kind === "slider" ? binFor(q, mine) : null;
  const lo = bin ? bin.lo : mine;
  const hi = bin ? bin.hi : mine;
  let below = 0;
  let above = 0;
  for (const [a, n] of Object.entries(r.counts)) {
    const v = Number(a);
    if (v < lo) below += n;
    else if (v > hi) above += n;
  }
  const t = r.total || 1;
  // never "more than 100% of people": you're one of them
  const cap = (n: number) => Math.min(99, Math.floor((n / t) * 100));
  return { below: cap(below), above: cap(above) };
}

/** Most common answer(s), by label. */
export function modeAnswer(counts: Counts): string | null {
  let best: string | null = null;
  for (const [a, n] of Object.entries(counts)) if (best === null || n > counts[best]) best = a;
  return best;
}

/**
 * The sentence under the reveal. The bands already show the numbers,
 * so this says what they mean instead of repeating them.
 */
export function revealCopy(q: Question, r: AnswerResult): { headline: string; sub: string } {
  if (r.total <= 1) return { headline: "First answer of the day.", sub: "Check back later as the crowd shows up." };

  if (q.kind === "slider") {
    const mode = modeAnswer(r.counts);
    const modeText = mode !== null ? answerLabel(q, mode) : answerLabel(q, r.answer);
    const takes = SLIDER_TAKES[q.id];
    const { below, above } = percentiles(r, q);
    // in the most common range, or close to the middle either way: that's mainstream
    if (r.isTop || Math.abs(below - above) <= 20) {
      return { headline: "Right in the middle of everyone.", sub: takes?.same ?? "That’s the most common answer." };
    }
    const words = q.compare ?? { more: "said more than", less: "said less than" };
    const more = below >= above;
    // "are more relaxed than" reads better as "You’re more relaxed than"
    const say = (w: string, n: number) => (w.startsWith("are ") ? `You’re ${w.slice(4)} ${n}% of people.` : `You ${w} ${n}% of people.`);
    const line = more ? say(words.more, below) : say(words.less, above);
    return { headline: line, sub: takes ? (more ? takes.more : takes.less) : `Most common: ${modeText}.` };
  }

  const take = CHOICE_TAKES[q.id]?.[r.answer];
  // how far ahead the top answer is: "barely" only when it really is close
  const sorted = Object.values(r.counts).sort((a, b) => b - a);
  const lead = r.total ? ((sorted[0] ?? 0) - (sorted[1] ?? 0)) / r.total : 1;
  const level =
    r.isTop && r.pct >= 50
      ? "Squarely mainstream on this one."
      : r.isTop && lead < 0.06
        ? "The most popular answer, but only just."
        : r.isTop
          ? "The most popular answer."
          : r.pct >= 25
            ? "Not the majority, but far from alone."
            : r.pct >= 10
              ? "A minority take. Respect."
              : "Rare. Hardly anyone said this.";
  if (take) return { headline: take.replace("{pct}", String(r.pct)), sub: level };
  return { headline: level, sub: "" };
}

/** Below this many votes, the reveal shows an "early results" note. */
export const EARLY_RESULTS_THRESHOLD = 10;
