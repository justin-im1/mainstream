"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import ProgressDots from "./ProgressDots";
import { castVote, getProgress, saveAnswer } from "@/lib/client-store";
import { answerLabel, formatTime, QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { compareAnswer } from "@/lib/scoring";

const HINTS = [
  "be honest. no right answers.",
  "nobody's judging (much)",
  "just tell the truth",
  "quick, don't overthink it",
  "last one!",
];

export default function QuestionView({
  round,
  number,
  question,
}: {
  round: number;
  number: number;
  question: Question;
}) {
  const router = useRouter();
  const revealHref = `/play/${number}/reveal`;
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [slider, setSlider] = useState<number>(
    question.kind === "slider" ? Math.round((question.min + question.max) / 2) : 0,
  );

  // Already answered? Go straight to the reveal.
  useEffect(() => {
    if (getProgress(round)[question.id]) router.replace(revealHref);
    else router.prefetch(revealHref);
  }, [round, question.id, revealHref, router]);

  async function submit(answer: string) {
    if (picked) return;
    setPicked(answer);
    setError(null);
    try {
      const res = await castVote(question.id, answer);
      saveAnswer(round, question.id, compareAnswer(res.answer, res.counts));
      router.push(revealHref);
    } catch (e) {
      setPicked(null);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots current={number} />

      <div key={question.id} className="mt-6 flex items-center gap-3">
        <div
          className="ms-pop grid place-items-center h-[4.5rem] w-[4.5rem] shrink-0 rounded-full bg-foam sticker text-[2.4rem]"
          style={{ ["--r" as string]: "-8deg" }}
          aria-hidden
        >
          {question.emoji}
        </div>
        <p className="hand text-xl text-coral-soft -rotate-2 leading-tight">
          hole {number} of {QUESTIONS_PER_ROUND}
          <br />
          <span className="text-foam/60 text-lg">{HINTS[number - 1]}</span>
        </p>
      </div>

      <h2 className="ms-rise display mt-5 mb-7 text-[2.75rem] text-balance" style={{ animationDelay: "60ms" }}>
        {question.prompt}
      </h2>

      {question.kind === "slider" ? (
        <div className="ms-rise flex-1 flex flex-col" style={{ animationDelay: "120ms" }}>
          <SliderValue question={question} value={slider} />
          <input
            type="range"
            min={question.min}
            max={question.max}
            step={1}
            value={slider}
            onChange={(e) => setSlider(Number(e.target.value))}
            onPointerUp={() => navigator.vibrate?.(6)}
            disabled={!!picked}
            className="ms-range mt-4"
            style={{ ["--fill" as string]: `${((slider - question.min) / (question.max - question.min)) * 100}%` }}
            aria-label={question.prompt}
            aria-valuetext={answerLabel(question, String(slider))}
          />
          <div className="flex justify-between text-sm font-bold text-foam/60 -mt-1 px-1">
            <span>{answerLabel(question, String(question.min))}</span>
            <span>{answerLabel(question, String(question.max))}</span>
          </div>
          <RippleButton
            onClick={() => submit(String(slider))}
            disabled={!!picked}
            data-pressed={picked ? "true" : undefined}
            className="btn btn-coral mt-auto w-full py-5 text-2xl"
          >
            {picked ? "Swinging…" : "Lock it in"}
          </RippleButton>
        </div>
      ) : question.kind === "binary" ? (
        <div className="relative grid grid-cols-2 gap-4">
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                data-pressed={isPicked ? "true" : undefined}
                style={{ animationDelay: `${120 + i * 80}ms` }}
                className={`ms-rise btn !rounded-[1.75rem] min-h-44 px-3 py-6 text-[1.55rem] leading-tight text-balance transition-opacity ${
                  isPicked ? "btn-coral" : "btn-foam"
                } ${picked && !isPicked ? "opacity-40" : ""}`}
              >
                {opt}
              </RippleButton>
            );
          })}
          <span
            className="ms-pop pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center h-12 w-12 rounded-full bg-ink text-foam hand text-xl ring-4 ring-foam/0"
            style={{ animationDelay: "320ms" }}
            aria-hidden
          >
            or
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                data-pressed={isPicked ? "true" : undefined}
                style={{ animationDelay: `${120 + i * 70}ms` }}
                className={`ms-rise btn !justify-between w-full pl-6 pr-4 py-4 text-[1.35rem] transition-opacity ${
                  isPicked ? "btn-coral" : "btn-foam"
                } ${picked && !isPicked ? "opacity-40" : ""}`}
              >
                <span>{opt}</span>
                <span
                  aria-hidden
                  className={`h-7 w-7 rounded-full border-[3px] grid place-items-center ${
                    isPicked ? "border-foam bg-foam" : "border-ink/20"
                  }`}
                >
                  {isPicked && <span className="h-3 w-3 rounded-full bg-coral" />}
                </span>
              </RippleButton>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-ink/60 ring-1 ring-coral/50 px-4 py-3 text-center font-bold">
          {error}
        </p>
      )}
    </div>
  );
}

function SliderValue({ question, value }: { question: Extract<Question, { kind: "slider" }>; value: number }) {
  const edge =
    (value === question.max && question.maxLabel) || (value === question.min && question.minLabel) || null;
  if (edge) {
    return (
      <div className="text-center h-[6.5rem] flex items-center justify-center">
        <span className="display text-[3.6rem] text-foam">{edge}</span>
      </div>
    );
  }
  if (question.format === "time") {
    const t = formatTime(value);
    return (
      <div className="text-center h-[6.5rem] flex items-center justify-center">
        <span className="display text-[6.5rem] tabular-nums text-foam">{t.time}</span>
        <span className="display text-4xl text-foam/60 ml-2 self-end mb-3">{t.ampm}</span>
      </div>
    );
  }
  return (
    <div className="text-center h-[6.5rem] flex items-center justify-center">
      <span className="display text-[6.5rem] tabular-nums text-foam">{value}</span>
      {question.unit && <span className="display text-4xl text-foam/60 ml-2 self-end mb-3">{question.unit}</span>}
    </div>
  );
}
