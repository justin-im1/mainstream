"use client";

import { useEffect, useState } from "react";
import Stripes from "./Stripes";
import { fitStyle } from "@/lib/fit";
import { getProgress, type RoundProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { compareAnswer, type Counts } from "@/lib/scoring";
import { findQuestion } from "@/lib/questions";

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
      final[qid] = c && Object.keys(c).length ? compareAnswer(r.answer, c, findQuestion(qid)?.question) : r;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setState({ live: summarize(round, live), final: summarize(round, final) });
  }, [round, counts]);

  if (!state) return null;
  const { live, final } = state;
  const changed = live.tier.name !== final.tier.name;

  return (
    <section className="ms-rise mt-10 border-t hairline pt-6">
      <p className="meta">Your final verdict</p>
      <p className="text-[15px] text-ink/55 mt-1">You ended up {final.tier.article.trim()}</p>
      <p className="mega fit uppercase mt-2" style={fitStyle(final.tier.name, "3.8rem")}>{final.tier.name}</p>
      <p className="mt-3 text-[15px] text-ink/55">
        {changed
          ? `Live, you were ${live.tier.article}${live.tier.name}. The late crowd changed things.`
          : "Same as your live result. The crowd didn’t budge."}
      </p>
      <div className="mt-6">
        <Stripes rows={final.answered} rowHeight={18} gap={6} showPct />
      </div>
    </section>
  );
}
