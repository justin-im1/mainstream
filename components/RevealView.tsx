"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProgressDots from "./ProgressDots";
import RippleButton from "./RippleButton";
import SplitRiver, { StreamLegend } from "./SplitRiver";
import { getProgress } from "@/lib/client-store";
import { answerLabel, QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { EARLY_RESULTS_THRESHOLD, revealMessage, type AnswerResult } from "@/lib/scoring";

export default function RevealView({
  round,
  number,
  question,
}: {
  round: number;
  number: number;
  question: Question;
}) {
  const router = useRouter();
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [done, setDone] = useState(false);
  const isLast = number >= QUESTIONS_PER_ROUND;
  const nextHref = isLast ? "/results" : `/play/${number + 1}`;

  useEffect(() => {
    const r = getProgress(round)[question.id];
    if (!r) {
      router.replace(`/play/${number}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setResult(r);
    router.prefetch(nextHref);
  }, [round, question.id, number, nextHref, router]);

  if (!result) return <div className="flex-1" />;

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots round={round} current={number} />
      <h2 className="mt-6 text-xl font-extrabold text-foam/85 text-balance">{question.prompt}</h2>
      <p className="mt-1 text-sm font-bold text-foam/60">
        You said <span className="text-coral-soft">{answerLabel(question, result.answer)}</span>
      </p>

      <div className="mt-6">
        <SplitRiver question={question} result={result} onDone={() => setDone(true)} />
      </div>

      <div className={`transition-all duration-500 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}`}>
        <p className="mt-4 text-center text-2xl font-black text-balance">{revealMessage(result)}</p>
        {result.total < EARLY_RESULTS_THRESHOLD && (
          <p className="mt-1 text-center text-sm font-bold text-foam/60">
            Early results: {result.total} {result.total === 1 ? "player" : "players"} so far
          </p>
        )}
        <div className="mt-5">
          <StreamLegend question={question} result={result} />
        </div>
        <p className="mt-4 text-center font-extrabold text-foam/80">
          +{result.score} points{result.isTop && " · #1 answer bonus!"}
        </p>
        <RippleButton
          onClick={() => router.push(nextHref)}
          className="mt-5 w-full rounded-full bg-white text-ocean text-xl font-black py-4 active:scale-[0.98] transition"
        >
          {isLast ? "See your results →" : "Next question →"}
        </RippleButton>
      </div>
    </div>
  );
}
