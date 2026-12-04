"use client";

// The shared pieces of every reveal: the verdict line and the Next button.

import BandButton from "@/components/BandButton";
import { useEffect, useRef } from "react";
import { type Question } from "@/lib/questions";
import { EARLY_RESULTS_THRESHOLD, levelFor, revealCopy, type AnswerResult } from "@/lib/scoring";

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
      className={`mt-8 [@media(max-height:700px)]:mt-5 transition-all duration-700 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"} ${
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
