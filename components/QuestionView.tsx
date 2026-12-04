"use client";

import BandButton from "@/components/BandButton";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Bands from "./Bands";
import ChoiceStage from "./ChoiceStage";
import SliderStage from "./SliderStage";
import { NextBar, Verdict } from "./RevealView";
import ProgressDots from "./ProgressDots";
import { castVote, saveAnswer, VoteError } from "@/lib/client-store";
import { QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { compareAnswer, type AnswerResult } from "@/lib/scoring";
import { noBreakHyphens } from "@/lib/nobreak";
import { buzz, playTap } from "@/lib/sound";

/**
 * One question, start to finish, without leaving the page: answer it, watch the crowd split
 * (choices resize in place; a slider becomes its ranges), read the verdict, then Next.
 */
export default function QuestionView({
  round,
  number,
  question,
  onNext,
}: {
  round: number;
  number: number;
  question: Question;
  onNext: () => void;
}) {
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState<{ message: string; closed: boolean } | null>(null);
  const [slow, setSlow] = useState(false);
  // a ref, not state: two taps in the same instant must not both send a vote
  const busy = useRef(false);
  // the reveal happens right here: the answers you tapped (or the slider's ranges) become the chart
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [done, setDone] = useState(false);
  const isLast = number >= QUESTIONS_PER_ROUND;
  const [slider, setSlider] = useState<number>(
    question.kind === "slider" ? Math.round((question.min + question.max) / 2) : 0,
  );

  useEffect(() => {
    if (isLast) router.prefetch("/results");
  }, [isLast, router]);

  async function submit(answer: string) {
    if (busy.current) return;
    busy.current = true;
    setPicked(answer);
    setError(null);
    // if the crowd is slow to answer, say so instead of sitting there
    const slowTimer = setTimeout(() => setSlow(true), 1200);
    try {
      // let the blue fill finish before moving on, so the tap gets its moment
      const slider = question.kind === "slider";
      const [res] = await Promise.all([castVote(question.id, answer), new Promise((r) => setTimeout(r, slider ? 480 : 540))]);
      const r = compareAnswer(res.answer, res.counts, question);
      // the server keeps your first answer (say, from another tab): show that one as yours
      if (res.answer !== answer) setPicked(res.answer);
      saveAnswer(round, question.id, r);
      setResult(r);
    } catch (e) {
      busy.current = false;
      setPicked(null);
      setError({
        message: e instanceof VoteError ? e.message : "Something went wrong counting your answer. Try again.",
        closed: e instanceof VoteError && e.kind === "closed",
      });
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
    }
  }

  return (
    <div data-reveal-root className="flex-1 flex flex-col">
      <ProgressDots current={number} done={!!result} />

      <p key={`n-${question.id}`} className="ms-rise meta mt-10 [@media(max-height:700px)]:mt-6">
        Question {number} / {QUESTIONS_PER_ROUND}
      </p>
      <h2
        key={question.id}
        className={`ms-rise display mt-3 leading-[1.02] text-balance transition-[font-size,color] duration-[900ms] ease-[cubic-bezier(.75,0,.2,1)] ${
          result ? "text-[1.5rem] text-ink/55" : "text-[2.6rem]"
        }`}
        style={{ animationDelay: "40ms" }}
      >
        {noBreakHyphens(question.prompt)}
      </h2>

      {question.kind === "slider" ? (
        result ? (
          // the slider gives way to the crowd's ranges, right where it was
          <div className="mt-8 [@media(max-height:700px)]:mt-5">
            <Bands question={question} result={result} onDone={() => setDone(true)} />
          </div>
        ) : (
          <>
            <SliderStage question={question} value={slider} onChange={setSlider} disabled={!!picked} />
            <div className="action-bar !mt-0 !pt-[3px] !bg-none">
              <BandButton onClick={() => {
                  if (busy.current) return;
                  playTap();
                  buzz(8);
                  submit(String(slider));
                }} disabled={!!picked} pressed={!!picked} onAccent={false}>
                {picked ? "Adding you to the crowd…" : "Lock it in"}
              </BandButton>
            </div>
          </>
        )
      ) : (
        <ChoiceStage question={question} picked={picked} result={result} onPick={submit} onDone={() => setDone(true)} />
      )}

      {result && (
        <>
          <p className={`meta mt-3 !text-ink/60 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
            {result.total.toLocaleString()} {result.total === 1 ? "answer" : "answers"} so far
          </p>
          <Verdict question={question} result={result} done={done} />
          <NextBar done={done} isLast={isLast} onNext={onNext} />
        </>
      )}

      {/* status sits over the bottom of the screen, so it's seen even when the bands fill it */}
      {(error || (slow && !result)) && (
        <div role={error ? "alert" : "status"} className="status-toast">
          {error ? (
            <>
              <span>{error.message}</span>
              {error.closed && (
                <button onClick={() => router.replace("/")} className="link !text-ink shrink-0">
                  Play today’s
                </button>
              )}
            </>
          ) : (
            <span>Counting the crowd…</span>
          )}
        </div>
      )}
    </div>
  );
}
