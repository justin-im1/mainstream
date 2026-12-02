"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Ball, { moodFor } from "./Ball";
import ProgressDots from "./ProgressDots";
import RippleButton from "./RippleButton";
import SplitRiver, { StreamLegend } from "./SplitRiver";
import { getProgress } from "@/lib/client-store";
import { answerLabel, QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { EARLY_RESULTS_THRESHOLD, revealCopy, surfaceFor, type AnswerResult } from "@/lib/scoring";

const CONFETTI = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const d = 70 + (i % 3) * 30;
  return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 30, c: ["#e8463a", "#f7f1e3", "#ffcd4a", "#8fd17f"][i % 4] };
});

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

  const mood = moodFor(result);
  const copy = revealCopy(question, result);
  const surface = surfaceFor(result);

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots current={number} done />

      <div className="mt-4 flex items-start gap-3">
        <span className="text-3xl leading-none mt-0.5" aria-hidden>
          {question.emoji}
        </span>
        <div>
          <h2 className="display text-[1.6rem] text-foam/90 text-balance">{question.prompt}</h2>
          <p className="hand mt-1 text-lg text-coral-soft -rotate-1">
            you said &ldquo;{answerLabel(question, result.answer)}&rdquo;
          </p>
        </div>
      </div>

      <div className="mt-6 px-1 mx-auto w-full" style={{ maxWidth: "min(100%, calc(46dvh * 360 / 432))" }}>
        <SplitRiver question={question} result={result} onDone={() => setDone(true)} />
      </div>

      <div className={`transition-all duration-500 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        {/* Verdict card */}
        <div ref={verdictRef} className="relative mt-5">
          {done && result.isTop && (
            <div className="pointer-events-none absolute left-14 top-10" aria-hidden>
              {CONFETTI.map((c, i) => (
                <span
                  key={i}
                  className="ms-splash absolute block h-2.5 w-2.5 rounded-full"
                  style={{
                    background: c.c,
                    ["--dx" as string]: `${c.dx}px`,
                    ["--dy" as string]: `${c.dy}px`,
                    animationDuration: "1100ms",
                  }}
                />
              ))}
            </div>
          )}
          <div
            className={`flex items-center gap-4 rounded-[1.75rem] bg-foam text-ink p-4 pr-5 sticker ${
              done && mood === "shook" ? "ms-shake" : ""
            }`}
          >
            <div className={done ? "ms-pop" : ""}>
              <Ball mood={mood} size={70} />
            </div>
            <div className="min-w-0">
              <p className={`display text-balance ${copy.headline.length > 18 ? "text-[1.95rem]" : "text-[2.5rem]"}`}>{copy.headline}</p>
              <p className="font-bold text-ink/70 leading-snug mt-1">{copy.sub}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sun text-ink px-3.5 py-1.5 font-extrabold sticker !border-2 !shadow-[2px_3px_0_#081536]">
            <span aria-hidden>{surface.emoji}</span> {surface.name}
          </span>
          {result.total < EARLY_RESULTS_THRESHOLD ? (
            <span className="text-sm font-bold text-foam/60">
              Early results · {result.total} {result.total === 1 ? "player" : "players"}
            </span>
          ) : (
            <span className="text-sm font-bold text-foam/60 tabular-nums">{result.total.toLocaleString()} answers so far</span>
          )}
        </div>

        <div className="mt-6">
          <StreamLegend question={question} result={result} />
        </div>

        <RippleButton onClick={() => router.push(nextHref)} className="btn btn-foam mt-8 w-full py-4 text-xl">
          {isLast ? "See your round" : "Next hole"}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </RippleButton>
      </div>
    </div>
  );
}
