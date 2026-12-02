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

      <div key={question.id} className="mt-8 flex items-end justify-between gap-3">
        <p className="eyebrow text-ink/45">
          Question {number} of {QUESTIONS_PER_ROUND}
        </p>
        <span className="ms-pop text-[2.6rem] leading-none -mb-1" aria-hidden>
          {question.emoji}
        </span>
      </div>

      <h2 className="ms-rise display mt-3 text-[2.9rem] text-balance" style={{ animationDelay: "60ms" }}>
        {question.prompt}
      </h2>
      <p className="hand mt-2 mb-8 text-lg text-accent -rotate-1">{HINTS[number - 1]}</p>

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
            className="ms-range mt-6"
            style={{ ["--fill" as string]: `${((slider - question.min) / (question.max - question.min)) * 100}%` }}
            aria-label={question.prompt}
            aria-valuetext={answerLabel(question, String(slider))}
          />
          <div className="flex justify-between text-xs font-semibold text-ink/45 -mt-1">
            <span>{answerLabel(question, String(question.min))}</span>
            <span>{answerLabel(question, String(question.max))}</span>
          </div>
          <RippleButton
            onClick={() => submit(String(slider))}
            disabled={!!picked}
            data-pressed={picked ? "true" : undefined}
            className="btn btn-ink mt-auto w-full py-[1.1rem] text-lg"
          >
            {picked ? "Adding you to the crowd…" : "Lock it in"}
          </RippleButton>
        </div>
      ) : question.kind === "binary" ? (
        <div className="relative grid grid-cols-2 gap-3">
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                data-pressed={isPicked ? "true" : undefined}
                style={{ animationDelay: `${120 + i * 80}ms` }}
                className={`ms-rise option btn !rounded-[1.6rem] min-h-44 px-4 py-6 text-[1.25rem] leading-tight text-balance ${
                  picked && !isPicked ? "opacity-35" : ""
                }`}
              >
                {opt}
              </RippleButton>
            );
          })}
          <span
            className="ms-pop pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center h-11 w-11 rounded-full bg-paper display italic text-xl text-ink/70"
            style={{ animationDelay: "320ms" }}
            aria-hidden
          >
            or
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                data-pressed={isPicked ? "true" : undefined}
                style={{ animationDelay: `${120 + i * 70}ms` }}
                className={`ms-rise option btn !justify-between w-full !rounded-[1.25rem] pl-6 pr-5 py-[1.1rem] text-[1.15rem] ${
                  picked && !isPicked ? "opacity-35" : ""
                }`}
              >
                <span>{opt}</span>
                <span
                  aria-hidden
                  className={`h-5 w-5 rounded-full grid place-items-center ${isPicked ? "bg-white" : "ring-[1.5px] ring-inset ring-ink/20"}`}
                >
                  {isPicked && <span className="h-2 w-2 rounded-full bg-accent" />}
                </span>
              </RippleButton>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-ink text-paper px-4 py-3 text-center font-semibold">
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
        <span className="display text-[3.6rem] text-ink">{edge}</span>
      </div>
    );
  }
  if (question.format === "time") {
    const t = formatTime(value);
    return (
      <div className="text-center h-[6.5rem] flex items-center justify-center">
        <span className="display text-[7rem] tabular-nums text-ink">{t.time}</span>
        <span className="display italic text-4xl text-ink/45 ml-2 self-end mb-3">{t.ampm}</span>
      </div>
    );
  }
  return (
    <div className="text-center h-[6.5rem] flex items-center justify-center">
      <span className="display text-[7rem] tabular-nums text-ink">{value}</span>
      {question.unit && <span className="display italic text-4xl text-ink/45 ml-2 self-end mb-3">{question.unit}</span>}
    </div>
  );
}
