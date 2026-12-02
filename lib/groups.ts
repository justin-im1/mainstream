// How a question's answers split up: one group per answer, in option order.
import { answerLabel, type Question } from "./questions";
import type { AnswerResult } from "./scoring";

export type Group = { key: string; label: string; count: number; isYou: boolean; pct: number };

/** Sliders with many values keep the top 4 + yours, and fold the rest into "Other". */
export function buildGroups(question: Question, result: AnswerResult): Group[] {
  const counts = result.counts;
  const total = result.total || 1;
  const withPct = (g: Omit<Group, "pct">): Group => ({ ...g, pct: Math.round((g.count / total) * 100) });

  if (question.kind !== "slider") {
    return question.options
      .map((o) => withPct({ key: o, label: o, count: counts[o] ?? 0, isYou: o === result.answer }))
      .filter((g) => g.count > 0 || g.isYou);
  }
  const vals = Object.keys(counts)
    .map(Number)
    .filter((v) => counts[String(v)] > 0)
    .sort((a, b) => a - b);
  const mk = (v: number) =>
    withPct({ key: String(v), label: answerLabel(question, String(v)), count: counts[String(v)], isYou: String(v) === result.answer });
  if (vals.length <= 6) return vals.map(mk);
  const keep = new Set([...vals].sort((a, b) => counts[String(b)] - counts[String(a)]).slice(0, 4).map(String));
  keep.add(result.answer);
  const kept = vals.filter((v) => keep.has(String(v))).map(mk);
  const other = vals.filter((v) => !keep.has(String(v))).reduce((a, v) => a + counts[String(v)], 0);
  if (other > 0) kept.push(withPct({ key: "__other", label: "Other", count: other, isYou: false }));
  return kept;
}

/** "🟧🟧🟧⬛⬛⬛⬛⬛⬛⬛": ten squares, orange for the share of people who answered like you. */
export function squares(pct: number): string {
  const n = Math.max(1, Math.min(10, Math.round(pct / 10)));
  return "🟧".repeat(n) + "⬛".repeat(10 - n);
}
