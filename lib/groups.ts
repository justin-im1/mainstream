// How a question's answers split up: one group per answer, in option order (empty answers included, so the bands you tapped are the bands that resize).
import { type Question } from "./questions";
import { binCounts, binFor } from "./bins";
import type { AnswerResult } from "./scoring";

export type Group = { key: string; label: string; count: number; isYou: boolean; pct: number };

/** Sliders show tidy ranges ("0–5 min", "6–10 min", "30+ min") in order, with yours marked. */
export function buildGroups(question: Question, result: AnswerResult): Group[] {
  const counts = result.counts;
  const total = result.total || 1;
  const withPct = (g: Omit<Group, "pct">): Group => ({ ...g, pct: g.count > 0 ? Math.max(1, Math.round((g.count / total) * 100)) : 0 });

  if (question.kind !== "slider") {
    return question.options
      .map((o) => withPct({ key: o, label: o, count: counts[o] ?? 0, isYou: o === result.answer }));
  }
  const yours = binFor(question, Number(result.answer));
  return binCounts(question, counts)
    // empty ranges are dropped, except yours
    .filter((g) => g.count > 0 || g.bin.label === yours.label)
    .map((g) => withPct({ key: g.bin.label, label: g.bin.label, count: g.count, isYou: g.bin.label === yours.label }));
}

/** "🟦🟦🟦⬛⬛⬛⬛⬛⬛⬛": ten squares, blue for the share of people who answered like you. */
export function squares(pct: number): string {
  const n = Math.max(1, Math.min(10, Math.round(pct / 10)));
  return "🟦".repeat(n) + "⬛".repeat(10 - n);
}
