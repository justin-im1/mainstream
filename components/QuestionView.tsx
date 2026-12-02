"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import ProgressDots from "./ProgressDots";
import { castVote, getProgress, saveAnswer } from "@/lib/client-store";
import { answerLabel, formatTime, QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { compareAnswer } from "@/lib/scoring";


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
      // let the orange fill finish before moving on, so the tap gets its moment
      const [res] = await Promise.all([castVote(question.id, answer), new Promise((r) => setTimeout(r, 480))]);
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

      <p key={`n-${question.id}`} className="ms-rise mt-10 text-[13px] text-ink/45 tabular-nums">
        Question {number} of {QUESTIONS_PER_ROUND}
      </p>
      <h2 key={question.id} className="ms-rise display mt-3 text-[2.6rem] leading-[1.02] text-balance" style={{ animationDelay: "40ms" }}>
        {question.prompt}
      </h2>

      {question.kind === "slider" ? (
        <div className="ms-rise mt-auto pt-10 flex flex-col" style={{ animationDelay: "100ms" }}>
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
          <div className="flex justify-between text-[13px] text-ink/45 -mt-1">
            <span>{answerLabel(question, String(question.min))}</span>
            <span>{answerLabel(question, String(question.max))}</span>
          </div>
          <div className="action-bar !mt-6">
            <RippleButton
              onClick={() => submit(String(slider))}
              disabled={!!picked}
              data-pressed={picked ? "true" : undefined}
              className="btn btn-ink w-full py-[1.1rem] text-[17px]"
            >
              {picked ? "Adding you to the crowd…" : "Lock it in"}
            </RippleButton>
          </div>
        </div>
      ) : (
        <div className="mt-auto pt-10 pb-2">
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                data-pressed={isPicked ? "true" : undefined}
                ripple={false}
                style={{ animationDelay: `${100 + i * 60}ms` }}
                className={`ms-rise choice ${question.kind === "binary" ? "py-6 text-[1.6rem]" : "text-[1.3rem]"} font-[550] tracking-[-0.025em] ${
                  picked && !isPicked ? "opacity-30" : ""
                }`}
              >
                <span>{opt}</span>
                <span className="mark" aria-hidden>
                  You
                </span>
              </RippleButton>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-[15px] text-ink">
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
      <div className="h-[7.5rem] flex items-end">
        <span className="mega uppercase text-[5.5rem] text-ink">{edge}</span>
      </div>
    );
  }
  if (question.format === "time") {
    const t = formatTime(value);
    return (
      <div className="h-[7.5rem] flex items-end">
        <span className="mega text-[8.5rem] text-ink">{t.time}</span>
        <span className="ml-3 mb-2 text-[1.25rem] font-semibold text-ink/40">{t.ampm}</span>
      </div>
    );
  }
  return (
    <div className="h-[7.5rem] flex items-end">
      <span className="mega text-[8.5rem] text-ink">{value}</span>
      {question.unit && <span className="ml-3 mb-2 text-[1.25rem] font-semibold text-ink/40">{question.unit}</span>}
    </div>
  );
}
