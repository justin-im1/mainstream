import { buildGroups } from "@/lib/groups";
import { findQuestion } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";

/**
 * Your day as stripes: one row per question, split by how everyone answered.
 * Your slice is blue; everyone else is ink (or paper, on dark backgrounds).
 */
export default function Stripes({
  rows,
  rowHeight = 18,
  gap = 6,
  tone = "light",
  showPct = false,
  animate = false,
  delay = 150,
  labelled = false,
}: {
  rows: { questionId: string; result: AnswerResult }[];
  rowHeight?: number;
  gap?: number;
  /** light: on paper · dark: on ink · accent: on the flood (your slice is the accent) */
  tone?: "light" | "dark" | "accent";
  showPct?: boolean;
  animate?: boolean;
  /** ms before the first row starts growing */
  delay?: number;
  /** each row starts with its question's emoji, so the bars can be told apart */
  labelled?: boolean;
}) {
  const others = tone === "dark" ? "bg-paper/85" : "bg-ink";
  const mine = tone === "accent" ? "bg-you" : "bg-accent";
  return (
    <div className="flex flex-col" style={{ gap }}>
      {rows.map((row, i) => {
        const q = findQuestion(row.questionId)?.question;
        const groups = q ? buildGroups(q, row.result) : [];
        return (
          <div key={row.questionId} className="flex items-center gap-3">
            {labelled && q && (
              <span aria-hidden className="w-6 shrink-0 text-center leading-none" style={{ fontSize: Math.min(18, rowHeight * 0.72) }}>
                {q.emoji}
              </span>
            )}
            <div
              className={`flex flex-1 gap-[2px] ${animate ? "ms-grow" : ""}`}
              style={{ height: rowHeight, animationDelay: animate ? `${delay + i * 110}ms` : undefined }}
            >
              {groups.map((g) => (
                <span
                  key={g.key}
                  className={g.isYou ? mine : others}
                  style={{ flexGrow: Math.max(g.count, 0.0001), flexBasis: 0, minWidth: 3 }}
                  title={`${g.label}: ${g.pct}%`}
                />
              ))}
            </div>
            {showPct && (
              <span className={`w-9 text-right text-[13px] tabular-nums ${tone === "dark" ? "text-paper/55" : tone === "accent" ? "text-ink/85 font-medium" : "text-ink/60"}`}>
                {row.result.pct}%
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
