"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CrowdReveal, { GroupLegend } from "./CrowdReveal";
import ProgressDots from "./ProgressDots";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { answerLabel, QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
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
  const level = levelFor(result);

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots current={number} done />

      <div className="mt-6">
        <h2 className="display text-[1.9rem] text-balance">
          <span aria-hidden className="mr-2 font-sans text-[1.6rem]">
            {question.emoji}
          </span>
          {question.prompt}
        </h2>
        <p className="mt-1.5 text-ink/55">
          You said <span className="font-semibold text-accent">{answerLabel(question, result.answer)}</span>
        </p>
      </div>

      <div className="mt-6 mx-auto w-full" style={{ maxWidth: "min(100%, calc(46dvh / 0.92))" }}>
        <CrowdReveal question={question} result={result} onDone={() => setDone(true)} />
      </div>

      <div className={`transition-all duration-700 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        <div ref={verdictRef} className={`mt-10 ${done && level.key === "rare" ? "ms-shake" : ""}`}>
          <p className={`display text-balance ${copy.headline.length > 20 ? "text-[2.3rem]" : "text-[2.9rem]"}`}>
            {copy.headline}
          </p>
          <p className="mt-2 text-[17px] text-ink/65">{copy.sub}</p>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full bg-ink text-paper px-3.5 py-1.5 text-sm font-semibold">
            <span aria-hidden>{level.emoji}</span> {level.name}
          </span>
          <span className="text-sm text-ink/50 tabular-nums">
            {result.total < EARLY_RESULTS_THRESHOLD
              ? `Early results · ${result.total} ${result.total === 1 ? "person" : "people"}`
              : `Live · ${result.total.toLocaleString()} answers`}
          </span>
        </div>

        <div className="mt-8">
          <GroupLegend question={question} result={result} />
        </div>

        <RippleButton onClick={() => router.push(nextHref)} className="btn btn-ink mt-9 w-full py-[1.1rem] text-lg">
          {isLast ? "See your results" : "Next question"}
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </RippleButton>
      </div>
    </div>
  );
}
