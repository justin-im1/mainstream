import type { AnsweredItem } from "@/lib/round-summary";
import { surfaceFor } from "@/lib/scoring";

/** A classic golf scorecard: one column per hole, with where you landed and how many agreed. */
export default function Scorecard({ items, compact = false }: { items: AnsweredItem[]; compact?: boolean }) {
  const cell = compact ? "py-1.5" : "py-2";
  return (
    <table className="w-full table-fixed border-collapse text-center text-ink">
      <thead>
        <tr className="bg-ink text-foam">
          <th className={`eyebrow !text-[0.65rem] text-left pl-3 ${cell} w-[4.5rem] font-bold`}>Hole</th>
          {items.map((_, i) => (
            <th key={i} className={`display text-lg ${cell}`}>
              {i + 1}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="border-b-2 border-ink/15">
          <td className={`eyebrow !text-[0.65rem] text-left pl-3 ${cell} text-ink/55`}>Lie</td>
          {items.map((it) => (
            <td key={it.questionId} className={`${cell} ${compact ? "text-xl" : "text-2xl"}`} title={surfaceFor(it.result).name}>
              {surfaceFor(it.result).emoji}
            </td>
          ))}
        </tr>
        <tr>
          <td className={`eyebrow !text-[0.65rem] text-left pl-3 ${cell} text-ink/55`}>Same</td>
          {items.map((it) => (
            <td
              key={it.questionId}
              className={`display ${compact ? "text-base" : "text-xl"} ${cell} tabular-nums ${it.result.isTop ? "text-rough" : it.result.pct < 10 ? "text-coral" : ""}`}
            >
              {it.result.pct}
              <span className="text-[0.6em] opacity-60">%</span>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
