"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Bands from "./Bands";
import ProgressDots from "./ProgressDots";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { EARLY_RESULTS_THRESHOLD, levelFor, revealCopy, type AnswerResult } from "@/lib/scoring";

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
  const verdictRef = useRef<HTMLDivElement>(null);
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

  // On short screens, bring the verdict into view once the crowd settles.
  useEffect(() => {
    if (!done) return;
    const el = verdictRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 16) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: r.bottom - window.innerHeight + 96, behavior: reduce ? "auto" : "smooth" });
    }
  }, [done]);

  if (!result) return <div className="flex-1" />;

  const copy = revealCopy(question, result);
  const rare = levelFor(result).key === "rare";

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots current={number} done />

      <h2 className="mt-6 text-[17px] leading-snug text-ink/55 text-balance">{question.prompt}</h2>

      <div className="mt-6">
        <Bands question={question} result={result} onDone={() => setDone(true)} />
        <p className={`mt-3 text-[12px] text-ink/40 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
          {result.total.toLocaleString()} {result.total === 1 ? "answer" : "answers"} so far
        </p>
      </div>

      <div
        ref={verdictRef}
        className={`mt-8 transition-all duration-700 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"} ${
          done && rare ? "ms-shake" : ""
        }`}
      >
        <p className={`display text-balance leading-[0.98] ${copy.headline.length > 30 ? "text-[2rem]" : "text-[2.35rem]"}`}>
          {copy.headline}
        </p>
        {copy.sub && <p className="mt-3 text-[17px] text-ink/60 text-pretty">{copy.sub}</p>}
        {result.total < EARLY_RESULTS_THRESHOLD && (
          <p className="mt-2 text-[13px] text-ink/45">
            Early results: only {result.total} {result.total === 1 ? "person has" : "people have"} answered so far.
          </p>
        )}
      </div>

      <div className={`action-bar transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <RippleButton onClick={() => router.push(nextHref)} className="btn btn-ink w-full py-[1.1rem] text-[17px]">
          {isLast ? "See who you are" : "Next question"}
        </RippleButton>
      </div>
    </div>
  );
}
