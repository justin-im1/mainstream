// the most common answer to each question of a finished round, as one plain sentence.
import { getRound, whoPhrase } from "@/lib/questions";
import { binCounts } from "@/lib/bins";
import { totalOf, type Counts } from "@/lib/scoring";

export type CrowdRow = {
  questionId: string;
  /** share of everyone who gave the most common answer (or range, for sliders) */
  pct: number;
  /** "wear shoes inside the house" */
  who: string;
  /** the answer (or slider range label) that row stands for, to match against yours */
  key: string;
};

export function crowdRows(round: number, counts: Record<string, Counts>): CrowdRow[] {
  return (getRound(round) ?? []).flatMap((q) => {
    const c = counts[q.id] ?? {};
    const total = totalOf(c);
    if (!total) return [];
    if (q.kind === "slider") {
      // compared by range, like the rest of the game ("think 0–5 min late is still on time")
      const top = binCounts(q, c).sort((a, b) => b.count - a.count)[0];
      const who = q.who ? q.who.replace("{x}", top.bin.label) : `said ${top.bin.label}`;
      return [{ questionId: q.id, pct: Math.round((top.count / total) * 100), who, key: top.bin.label }];
    }
    const [answer, n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return [{ questionId: q.id, pct: Math.round((n / total) * 100), who: whoPhrase(q, answer), key: answer }];
  });
}
