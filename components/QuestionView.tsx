"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import ProgressDots from "./ProgressDots";
import { castVote, getProgress, saveAnswer } from "@/lib/client-store";
import { answerLabel, type Question } from "@/lib/questions";
import { scoreAnswer } from "@/lib/scoring";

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
      saveAnswer(round, question.id, scoreAnswer(res.answer, res.counts));
      router.push(revealHref);
    } catch (e) {
      setPicked(null);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <ProgressDots round={round} current={number} />

      <h2 key={question.id} className="ms-rise mt-10 mb-8 text-[2rem] leading-tight font-black text-balance">
        {question.prompt}
      </h2>

      {question.kind === "slider" ? (
        <div className="ms-rise flex-1 flex flex-col" style={{ animationDelay: "80ms" }}>
          <div className="text-center">
            <div className="text-7xl font-black tabular-nums">{answerLabel(question, String(slider))}</div>
          </div>
          <input
            type="range"
            min={question.min}
            max={question.max}
            step={1}
            value={slider}
            onChange={(e) => setSlider(Number(e.target.value))}
            disabled={!!picked}
            className="mt-8 w-full h-3 accent-coral cursor-pointer"
            aria-label={question.prompt}
          />
          <div className="mt-2 flex justify-between text-sm font-bold text-foam/70">
            <span>{answerLabel(question, String(question.min))}</span>
            <span>{answerLabel(question, String(question.max))}</span>
          </div>
          <RippleButton
            onClick={() => submit(String(slider))}
            disabled={!!picked}
            className="mt-10 w-full rounded-full bg-coral py-5 text-2xl font-black shadow-[0_10px_30px_-8px_rgba(255,111,97,0.8)] active:scale-[0.98] transition disabled:opacity-70"
          >
            {picked ? "Dropping in…" : "Lock it in 💧"}
          </RippleButton>
        </div>
      ) : (
        <div
          className={
            question.kind === "binary" ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"
          }
        >
          {question.options.map((opt, i) => {
            const isPicked = picked === opt;
            return (
              <RippleButton
                key={opt}
                onClick={() => submit(opt)}
                disabled={!!picked}
                style={{ animationDelay: `${60 + i * 60}ms` }}
                className={`ms-rise rounded-[2rem] border-2 font-extrabold transition active:scale-[0.97] ${
                  question.kind === "binary" ? "min-h-40 text-2xl px-3" : "py-5 text-xl px-6"
                } ${
                  isPicked
                    ? "bg-coral border-coral text-white scale-[1.02]"
                    : picked
                      ? "bg-white/5 border-white/10 text-white/40"
                      : "bg-white/10 border-white/25 text-white hover:bg-white/15"
                }`}
              >
                {opt}
              </RippleButton>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-black/25 px-4 py-3 text-center font-bold">
          {error}
        </p>
      )}
    </div>
  );
}
