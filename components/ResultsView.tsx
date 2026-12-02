"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { answerEmoji, TOP_BONUS } from "@/lib/scoring";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

export default function ResultsView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      const next = sum.answered.length + 1;
      router.replace(sum.answered.length === 0 ? "/" : `/play/${next}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    router.prefetch("/share");
  }, [round, router]);

  if (!s) return <div className="flex-1" />;

  return (
    <div className="flex-1 flex flex-col text-center">
      <p className="ms-rise mt-4 text-sm font-bold uppercase tracking-[0.2em] text-foam/70">Round #{round} complete</p>
      <div className="ms-rise mt-4 text-7xl" style={{ animationDelay: "100ms" }}>
        {s.title.emoji}
      </div>
      <h1 className="ms-rise mt-2 text-4xl font-black" style={{ animationDelay: "180ms" }}>
        {s.title.name}
      </h1>
      <p className="ms-rise mt-1 text-foam/80 font-semibold" style={{ animationDelay: "240ms" }}>
        {s.title.blurb}
      </p>
      <p className="ms-rise mt-5 text-5xl font-black tabular-nums" style={{ animationDelay: "300ms" }}>
        {s.totalScore}
        <span className="text-xl text-foam/60"> / {QUESTIONS_PER_ROUND * (100 + TOP_BONUS)}</span>
      </p>

      {/* Your river: one stream per question */}
      <ol className="mt-8 space-y-2.5 text-left">
        {s.answered.map((a, i) => (
          <li
            key={a.questionId}
            className="ms-rise rounded-2xl bg-white/10 p-3"
            style={{ animationDelay: `${380 + i * 90}ms` }}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{answerEmoji(a.result)}</span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-bold text-foam/75">{a.prompt}</p>
                <div className="mt-1.5 h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${a.result.isTop ? "bg-white" : "bg-coral"}`}
                    style={{ width: `${Math.max(3, a.result.pct)}%` }}
                  />
                </div>
              </div>
              <span className="w-12 text-right font-black tabular-nums">{a.result.pct}%</span>
            </div>
          </li>
        ))}
      </ol>

      <RippleButton
        onClick={() => router.push("/share")}
        className="mt-8 w-full rounded-full bg-coral text-2xl font-black py-5 shadow-[0_10px_30px_-8px_rgba(255,111,97,0.8)] active:scale-[0.98] transition"
      >
        Share your river 🌊
      </RippleButton>
      <Link href="/yesterday" className="mt-4 font-bold text-foam/80 underline underline-offset-4">
        See yesterday&apos;s results
      </Link>
      <p className="mt-6 text-sm text-foam/60 font-semibold">New questions at midnight. Come back tomorrow!</p>
    </div>
  );
}
