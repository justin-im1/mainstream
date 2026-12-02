import { buildGroups } from "@/lib/groups";
import { findQuestion } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";

/**
 * Your day as stripes: one row per question, split by how everyone answered.
 * Your slice is orange; everyone else is ink (or paper, on dark backgrounds).
 */
export default function Stripes({
  rows,
  rowHeight = 18,
  gap = 6,
  tone = "light",
  showPct = false,
  animate = false,
  delay = 150,
}: {
  rows: { questionId: string; result: AnswerResult }[];
  rowHeight?: number;
  gap?: number;
  /** light: on paper · dark: on ink · accent: on orange (your slice turns white) */
  tone?: "light" | "dark" | "accent";
  showPct?: boolean;
  animate?: boolean;
  /** ms before the first row starts growing */
  delay?: number;
}) {
  const others = tone === "dark" ? "bg-paper/85" : "bg-ink";
  const mine = tone === "accent" ? "bg-white" : "bg-accent";
  return (
    <div className="flex flex-col" style={{ gap }}>
      {rows.map((row, i) => {
        const q = findQuestion(row.questionId)?.question;
        const groups = q ? buildGroups(q, row.result) : [];
        return (
          <div key={row.questionId} className="flex items-center gap-3">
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
              <span className={`w-9 text-right text-[13px] tabular-nums ${tone === "dark" ? "text-paper/55" : "text-ink/60"}`}>
                {row.result.pct}%
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
