"use client";

import BandButton from "@/components/BandButton";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Bands from "./Bands";
import ProgressDots from "./ProgressDots";
import { getProgress } from "@/lib/client-store";
import { QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { noBreakHyphens } from "@/lib/nobreak";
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
      <ProgressDots current={number} done />

      <p className="meta mt-10">
        Question {number} / {QUESTIONS_PER_ROUND}
      </p>
      <h2 className="display mt-3 text-[1.5rem] leading-[1.02] text-ink/55 text-balance">{noBreakHyphens(question.prompt)}</h2>

      <div className="mt-8">
        <Bands question={question} result={result} onDone={() => setDone(true)} />
        <p className={`meta mt-3 !text-ink/60 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
          {result.total.toLocaleString()} {result.total === 1 ? "answer" : "answers"} so far
        </p>
      </div>

      <Verdict question={question} result={result} done={done} />
      <NextBar done={done} isLast={isLast} onNext={() => router.push(nextHref)} />
    </div>
  );
}

/** The one-line read on your answer, fading in once the chart settles. */
export function Verdict({ question, result, done }: { question: Question; result: AnswerResult; done: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const copy = revealCopy(question, result);
  const rare = levelFor(result).key === "rare";

  // On short screens, bring the verdict into view once the crowd settles.
  useEffect(() => {
    if (!done) return;
    const el = ref.current;
    if (!el) return;
    // the pinned button covers the bottom of the screen, so clear that, not the screen edge
    const bar = [...document.querySelectorAll<HTMLElement>(".action-bar")].find((b) => b.offsetParent);
    // scroll whichever is scrolling: the window on phones, the framed stage on wide screens
    const stage = document.querySelector("main");
    const stageScrolls = !!stage && getComputedStyle(stage).overflowY === "auto";
    const bottom = stageScrolls ? stage!.getBoundingClientRect().bottom : window.innerHeight;
    const limit = (bar ? bottom - bar.offsetHeight : bottom) - 8;
    const r = el.getBoundingClientRect();
    if (r.bottom > limit) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      (stageScrolls ? stage! : window).scrollBy({ top: r.bottom - limit, behavior: reduce ? "auto" : "smooth" });
    }
  }, [done]);

  return (
    <div
      ref={ref}
      className={`mt-8 transition-all duration-700 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"} ${
        done && rare ? "ms-shake" : ""
      }`}
    >
      <p
        className={`display text-balance leading-[1] ${
          copy.headline.length > 52 ? "text-[1.8rem]" : copy.headline.length > 30 ? "text-[2rem]" : "text-[2.35rem]"
        }`}
      >
        {copy.headline}
      </p>
      {copy.sub && <p className="mt-3 text-[16px] text-ink/55 text-pretty">{copy.sub}</p>}
      {result.total < EARLY_RESULTS_THRESHOLD && (
        <p className="mt-2 text-[13px] text-ink/60">
          Early results: only {result.total} {result.total === 1 ? "person has" : "people have"} answered so far.
        </p>
      )}
    </div>
  );
}

export function NextBar({ done, isLast, onNext }: { done: boolean; isLast: boolean; onNext: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // once the reveal settles, the next step is the obvious place for focus (it only shows a ring for keyboard users)
  useEffect(() => {
    if (done) ref.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [done]);
  return (
    <div ref={ref} className={`action-bar transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
      <BandButton onClick={onNext}>{isLast ? "See who you are" : "Next question"}</BandButton>
    </div>
  );
}
