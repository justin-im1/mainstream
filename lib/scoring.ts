export type Counts = Record<string, number>;

export type AnswerResult = {
  answer: string;
  counts: Counts;
  total: number;
  /** % of players (including you) who gave your answer, 0–100 */
  pct: number;
  /** Your answer is the #1 answer (ties count) */
  isTop: boolean;
  /** pct + bonus if #1 */
  score: number;
};

export const TOP_BONUS = 10;

export function totalOf(counts: Counts): number {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}

export function scoreAnswer(answer: string, counts: Counts): AnswerResult {
  const total = totalOf(counts);
  const mine = counts[answer] ?? 0;
  const max = Math.max(0, ...Object.values(counts));
  const pct = total > 0 ? Math.round((mine / total) * 100) : 0;
  const isTop = mine > 0 && mine === max;
  return { answer, counts, total, pct, isTop, score: pct + (isTop ? TOP_BONUS : 0) };
}

export function answerEmoji(r: Pick<AnswerResult, "pct" | "isTop">): string {
  if (r.isTop) return "🌊";
  if (r.pct >= 10) return "💧";
  return "🏝️";
}

export type Title = { emoji: string; name: string; blurb: string };

export const TITLES: { min: number; title: Title }[] = [
  { min: 300, title: { emoji: "🌊", name: "Totally Mainstream", blurb: "You are the crowd." } },
  { min: 200, title: { emoji: "🏞️", name: "Going With the Flow", blurb: "You mostly think like everyone else." } },
  { min: 120, title: { emoji: "💧", name: "Bit of a Trickle", blurb: "You drift off course now and then." } },
  { min: 0, title: { emoji: "🏝️", name: "Off the Grid", blurb: "Pure chaos. Nobody thinks like you." } },
];

export function titleFor(totalScore: number): Title {
  return (TITLES.find((t) => totalScore >= t.min) ?? TITLES[TITLES.length - 1]).title;
}

/** The line shown on the reveal screen. */
export function revealMessage(r: AnswerResult): string {
  if (r.total <= 1) return "You're the first drop in this river 💧";
  if (r.isTop) return `You're in the main stream. ${r.pct}% agree`;
  if (r.pct >= 25) return `You're in a side stream. ${r.pct}% agree`;
  if (r.pct >= 10) return `A bit of a trickle. ${r.pct}% said this`;
  return `Only ${r.pct}% of people said this 💀`;
}

/** Below this many votes, the reveal shows an "early results" note. */
export const EARLY_RESULTS_THRESHOLD = 10;
