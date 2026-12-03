"use client";

import BandButton from "@/components/BandButton";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ChoiceStage from "./ChoiceStage";
import SliderStage from "./SliderStage";
import { NextBar, Verdict } from "./RevealView";
import ProgressDots from "./ProgressDots";
import { castVote, firstUnanswered, getProgress, saveAnswer, VoteError } from "@/lib/client-store";
import { QUESTIONS_PER_ROUND, type Question } from "@/lib/questions";
import { compareAnswer, type AnswerResult } from "@/lib/scoring";
import { noBreakHyphens } from "@/lib/nobreak";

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
  const [error, setError] = useState<{ message: string; closed: boolean } | null>(null);
  const [slow, setSlow] = useState(false);
  // a ref, not state: two taps in the same instant must not both send a vote
  const busy = useRef(false);
  // don't take answers until we've checked whether you already answered this one
  const ready = useRef(false);
  // choice questions reveal in place: the answers you tapped become the chart
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [done, setDone] = useState(false);
  const isLast = number >= QUESTIONS_PER_ROUND;
  const nextHref = isLast ? "/results" : `/play/${number + 1}`;
  const [slider, setSlider] = useState<number>(
    question.kind === "slider" ? Math.round((question.min + question.max) / 2) : 0,
  );

  // Already answered? Go straight to the reveal. Skipped an earlier one? Go back to it.
  useEffect(() => {
    if (getProgress(round)[question.id]) return router.replace(revealHref);
    const first = firstUnanswered(round);
    if (first !== null && first < number) return router.replace(`/play/${first}`);
    ready.current = true;
    router.prefetch(question.kind === "slider" ? revealHref : nextHref);
      // only on arrival: answering here reveals in place
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, question.id]);

  async function submit(answer: string) {
    if (busy.current || !ready.current) return;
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
      saveAnswer(round, question.id, r);
      if (slider) router.push(revealHref);
      else setResult(r);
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
    <div className="flex-1 flex flex-col">
      <ProgressDots current={number} done={!!result} />

      <p key={`n-${question.id}`} className="ms-rise meta mt-10">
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
        <>
          <SliderStage question={question} value={slider} onChange={setSlider} disabled={!!picked} />
          <div className="action-bar !mt-0 !pt-[3px] !bg-none">
            <BandButton onClick={() => submit(String(slider))} disabled={!!picked} pressed={!!picked} onAccent={false}>
              {picked ? "Adding you to the crowd…" : "Lock it in"}
            </BandButton>
          </div>
        </>
      ) : (
        <>
          <ChoiceStage question={question} picked={picked} result={result} onPick={submit} onDone={() => setDone(true)} />
          {result && (
            <>
              <p className={`meta mt-3 !text-ink/60 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
                {result.total.toLocaleString()} {result.total === 1 ? "answer" : "answers"} so far
              </p>
              <Verdict question={question} result={result} done={done} />
              <NextBar done={done} isLast={isLast} onNext={() => router.push(nextHref)} />
            </>
          )}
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
