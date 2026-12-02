"use client";

import { useEffect, useState } from "react";
import Ball from "./Ball";
import { getProgress, type RoundProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { compareAnswer, surfaceFor, type Counts } from "@/lib/scoring";

/**
 * Your answers from a finished round, re-scored against the final numbers.
 * Live results move during the day, so your title can change after you play.
 */
export default function YourVerdict({ round, counts }: { round: number; counts: Record<string, Counts> }) {
  const [state, setState] = useState<{ live: RoundSummary; final: RoundSummary } | null>(null);

  useEffect(() => {
    const live = getProgress(round);
    if (Object.keys(live).length === 0) return;
    const final: RoundProgress = {};
    for (const [qid, r] of Object.entries(live)) {
      const c = counts[qid];
      final[qid] = c && Object.keys(c).length ? compareAnswer(r.answer, c) : r;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setState({ live: summarize(round, live), final: summarize(round, final) });
  }, [round, counts]);

  if (!state) return null;
  const { live, final } = state;
  const changed = live.tier.name !== final.tier.name;

  return (
    <section className="ms-rise mt-6 rounded-[1.75rem] bg-foam text-ink sticker p-5">
      <div className="flex items-start gap-4">
        <Ball mood={final.tier.mood} size={58} />
        <div className="min-w-0">
          <p className="eyebrow text-ink/50">Your final verdict</p>
          <p className="display text-[2rem] mt-1 text-balance">
            You ended up {final.tier.article}
            {final.tier.name}
          </p>
          <p className="mt-1 text-sm font-semibold text-ink/60">
            {changed
              ? `Live, you were ${live.tier.article}${live.tier.name}. The late crowd changed things.`
              : "Same as your live result. The crowd didn't budge."}
          </p>
        </div>
      </div>
      <ul className="mt-4 divide-y-2 divide-ink/10 border-t-2 border-ink/10">
        {final.answered.map((a) => {
          const surface = surfaceFor(a.result);
          return (
            <li key={a.questionId} className="flex items-center gap-3 py-2">
              <span className="text-lg w-6 text-center" title={surface.name} aria-label={surface.name}>
                {surface.emoji}
              </span>
              <span className="flex-1 min-w-0 truncate font-bold">
                <span aria-hidden>{a.emoji}</span> {a.label}
              </span>
              <span className="text-sm font-extrabold text-ink/60 tabular-nums whitespace-nowrap">{a.result.pct}% same</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
