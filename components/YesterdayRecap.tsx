"use client";

import { useEffect, useState } from "react";
import { getProgress, type RoundProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { compareAnswer, type Counts } from "@/lib/scoring";
import { findQuestion } from "@/lib/questions";
import { binFor } from "@/lib/bins";
import type { CrowdRow } from "@/lib/crowd";

type Mine = { live: RoundSummary; final: RoundSummary; keys: Record<string, string> };

/** Your answer as a crowd row sees it: the option, or the slider range it falls in. */
function keyFor(qid: string, answer: string): string {
  const q = findQuestion(qid)?.question;
  return q?.kind === "slider" ? binFor(q, Number(answer)).label : answer;
}

/**
 * Yesterday, laid out like the results page: your final role (re-scored against the final
 * numbers), then one plain sentence per question for what most people said. A number turns
 * blue where you said the same. Without your answers from that day, it's just the crowd.
 */
export default function YesterdayRecap({ round, counts, rows }: { round: number; counts: Record<string, Counts>; rows: CrowdRow[] }) {
  // undefined until we've looked in storage, null when you didn't play that day
  const [mine, setMine] = useState<Mine | null | undefined>(undefined);

  useEffect(() => {
    const live = getProgress(round);
    if (Object.keys(live).length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
      setMine(null);
      return;
    }
    const final: RoundProgress = {};
    const keys: Record<string, string> = {};
    for (const [qid, r] of Object.entries(live)) {
      const c = counts[qid];
      final[qid] = c && Object.keys(c).length ? compareAnswer(r.answer, c, findQuestion(qid)?.question) : r;
      keys[qid] = keyFor(qid, r.answer);
    }
    setMine({ live: summarize(round, live), final: summarize(round, final), keys });
  }, [round, counts]);

  const agreed = mine ? rows.filter((r) => mine.keys[r.questionId] === r.key).length : 0;

  return (
    <>
      {mine ? (
        <Role live={mine.live} final={mine.final} />
      ) : (
        <p className={`mt-4 text-[17px] text-ink/70 text-pretty ${mine === null ? "ms-appear" : "invisible"}`}>
          You sat this one out. Here’s where everyone landed.
        </p>
      )}

      <section className={`mt-[min(2.5rem,3.5dvh)] ${mine ? "ms-rise" : ""}`} style={mine ? { animationDelay: "200ms" } : undefined}>
        <div className="flex items-baseline justify-between gap-4 mb-2">
          <p className="meta">What most people said</p>
          {mine && (
            <p className="meta !text-accent">
              You agreed on {agreed} of {rows.length}
            </p>
          )}
        </div>
        <ul className="border-b hairline">
          {rows.map((row) => {
            const same = !!mine && mine.keys[row.questionId] === row.key;
            return (
              <li key={row.questionId} className="flex items-baseline gap-4 border-t hairline py-[min(0.75rem,1.1dvh)]">
                <span className={`mega tabular-nums shrink-0 text-right w-14 text-[min(26px,3.5dvh)] ${same ? "text-accent" : ""}`}>
                  {row.pct}%
                </span>
                <span className="min-w-0 text-pretty leading-snug text-[min(15px,2.15dvh)] text-ink/80">{row.who}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function Role({ live, final }: { live: RoundSummary; final: RoundSummary }) {
  const changed = live.tier.name !== final.tier.name;
  return (
    <section className="mt-[min(1.75rem,2.6dvh)]">
      <p className="text-[17px] text-ink/70 ms-rise">You ended up {final.tier.article.trim()}</p>
      {/* one line, clearly smaller than the page title (condensed caps ≈ 0.47em each) */}
      <h2
        className="mega uppercase whitespace-nowrap mt-2 ms-rise"
        style={{ animationDelay: "80ms", fontSize: `min(3.2rem, 6.5dvh, calc(100cqw / ${(final.tier.name.length + 1) * 0.47}))` }}
      >
        {final.tier.name}
        <span className="text-accent">.</span>
      </h2>
      <p className="mt-[min(0.75rem,1.2dvh)] text-[min(16px,2.3dvh)] text-ink/70 text-pretty ms-rise" style={{ animationDelay: "160ms" }}>
        {changed ? `Live, you were ${live.tier.article}${live.tier.name}. The late votes moved you.` : "Same as your live result."}
      </p>
    </section>
  );
}
