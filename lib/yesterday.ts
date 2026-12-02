// Final results for a finished round: per-question breakdowns and the headline stats.
import { answerLabel, axisLabel, getRound, validAnswers, whoPhrase, type Question } from "./questions";
import { totalOf, type Counts } from "./scoring";

export type Row = { answer: string; label: string; tick: string; n: number; pct: number };
export type Stat = { q: Question; total: number; rows: Row[]; byCount: Row[] };

export function stat(q: Question, counts: Counts): Stat {
  const total = totalOf(counts);
  const rows = validAnswers(q)
    .map((a) => ({ answer: a, label: answerLabel(q, a), tick: axisLabel(q, a), n: counts[a] ?? 0 }))
    .filter((r) => q.kind !== "slider" || r.n > 0)
    .map((r) => ({ ...r, pct: total ? Math.round((r.n / total) * 100) : 0 }));
  return { q, total, rows, byCount: [...rows].sort((a, b) => b.n - a.n) };
}

export type Superlatives = {
  landslide: Stat | null;
  closest: Stat | null;
  rarest: { s: Stat; r: Row } | null;
};

export function superlatives(stats: Stat[]): Superlatives {
  const landslide = [...stats].sort((a, b) => b.byCount[0].pct - a.byCount[0].pct)[0] ?? null;
  const choices = stats.filter((s) => s.q.kind !== "slider" && s.byCount.length > 1);
  const closest =
    [...choices]
      .filter((s) => s !== landslide)
      .sort((a, b) => a.byCount[0].pct - a.byCount[1].pct - (b.byCount[0].pct - b.byCount[1].pct))[0] ?? null;
  const rarest =
    choices.flatMap((s) => s.rows.filter((r) => r.n > 0).map((r) => ({ s, r }))).sort((a, b) => a.r.pct - b.r.pct)[0] ??
    null;
  return { landslide, closest, rarest };
}

export function roundStats(round: number, counts: Record<string, Counts>): Stat[] {
  return (getRound(round) ?? []).map((q) => stat(q, counts[q.id] ?? {})).filter((s) => s.total > 0);
}

/** "86% left their bed a mess", for the home-screen teaser. */
export function headline(stats: Stat[]): string | null {
  const { landslide } = superlatives(stats);
  if (!landslide) return null;
  return `${landslide.byCount[0].pct}% ${whoPhrase(landslide.q, landslide.byCount[0].answer)}`;
}
