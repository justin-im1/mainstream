"use client";

import { useEffect, useState } from "react";
import Dot from "./Dot";
import MiniCrowd from "./MiniCrowd";
import { getProgress, type RoundProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { compareAnswer, type Counts } from "@/lib/scoring";

/**
 * Your answers from a finished round, re-scored against the final numbers.
 * Live results move during the day, so your role can change after you play.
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
    <section className="card ms-rise mt-7 p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-accent">Your final verdict</p>
          <p className="display text-[2.3rem] leading-[0.95] mt-2 text-balance">
            You ended up {final.tier.article}
            {final.tier.name}
          </p>
        </div>
        <Dot mood={final.tier.mood} size={54} />
      </div>
      <p className="mt-2 text-sm text-ink/55">
        {changed
          ? `Live, you were ${live.tier.article}${live.tier.name}. The late crowd changed things.`
          : "Same as your live result. The crowd didn't budge."}
      </p>
      <ul className="mt-5 divide-y divide-ink/10 border-t border-ink/10">
        {final.answered.map((a) => (
          <li key={a.questionId} className="flex items-center gap-3 py-2.5">
            <MiniCrowd result={a.result} size={30} />
            <span className="flex-1 min-w-0 truncate font-semibold">
              <span aria-hidden>{a.emoji}</span> {a.label}
            </span>
            <span className="display text-[1.2rem] tabular-nums">{a.result.pct}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
