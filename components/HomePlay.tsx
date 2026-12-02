"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import HomeCrowd from "./HomeCrowd";
import HowToPlay from "./HowToPlay";
import MiniCrowd from "./MiniCrowd";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { streak as getStreak } from "@/lib/streak";

const HOWTO_KEY = "ms:seen-howto";

type State =
  | { kind: "loading" }
  | { kind: "fresh" }
  | { kind: "partway"; next: number }
  | { kind: "done"; summary: RoundSummary };

export default function HomePlay({
  round,
  questionIds,
  players,
  yesterday,
}: {
  round: number;
  questionIds: string[];
  players: number;
  /** Teaser from yesterday's final results, or null on day one */
  yesterday: string | null;
}) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [streak, setStreak] = useState(0);
  const [howto, setHowto] = useState<null | "info" | "start">(null);

  useEffect(() => {
    const p = getProgress(round);
    const next = questionIds.findIndex((id) => !p[id]);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setStreak(getStreak(round));
    if (next === -1) setState({ kind: "done", summary: summarize(round, p) });
    else if (next > 0) setState({ kind: "partway", next: next + 1 });
    else setState({ kind: "fresh" });
    router.prefetch("/play/1");
  }, [round, questionIds, router]);

  function start() {
    if (state.kind === "partway") return router.push(`/play/${state.next}`);
    if (!localStorage.getItem(HOWTO_KEY)) return setHowto("start");
    router.push("/play/1");
  }

  const done = state.kind === "done" ? state.summary : null;

  return (
    <>
      <div className="mt-8">
        <HomeCrowd mood={done ? done.tier.mood : "idle"} note={state.kind === "fresh"} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-2 text-ink/70">
          <span className="ms-pulse h-2 w-2 rounded-full bg-accent" />
          {players > 0 ? (
            <span>
              <b className="font-semibold text-ink tabular-nums">{players.toLocaleString()}</b>{" "}
              {players === 1 ? "person" : "people"} played today
            </span>
          ) : (
            <span>Be the first to play today</span>
          )}
        </span>
        {streak >= 2 && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink/70">
            <span className="h-2 w-2 rounded-full bg-ink" />
            {streak}-day streak
          </span>
        )}
      </div>

      {done ? (
        <div className="ms-rise mt-6">
          <div className="card p-6">
            <p className="eyebrow text-ink/45">Today you&apos;re {done.tier.article.trim()}</p>
            <p className="display text-[3.1rem] mt-2">{done.tier.name}</p>
            <p className="mt-2 text-ink/60">{done.tier.line}</p>
            <div className="mt-5 flex justify-between">
              {done.answered.map((a) => (
                <MiniCrowd key={a.questionId} result={a.result} size={46} />
              ))}
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <RippleButton onClick={() => router.push("/results")} className="btn btn-ink py-4 text-[17px]">
              Your results
            </RippleButton>
            <RippleButton onClick={() => router.push("/share")} className="btn btn-accent py-4 text-[17px]">
              Share
            </RippleButton>
          </div>
          <p className="mt-5 text-center text-sm text-ink/55">
            New questions in <Countdown className="font-semibold text-ink" />
          </p>
        </div>
      ) : (
        <div className="ms-rise mt-6" style={{ animationDelay: "120ms" }}>
          <RippleButton
            onClick={start}
            disabled={state.kind === "loading"}
            className="btn btn-accent w-full py-[1.15rem] text-xl"
          >
            {state.kind === "partway" ? `Keep going · Question ${state.next}` : "Play today's five"}
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </RippleButton>
          <p className="mt-3 text-center text-sm text-ink/55">Answer honestly. See where you land.</p>
        </div>
      )}

      {yesterday && (
        <Link href="/yesterday" className="group card mt-6 flex items-center gap-3 px-5 py-4 hover:shadow-lg transition">
          <span className="flex-1 min-w-0">
            <span className="eyebrow text-accent block">Yesterday&apos;s results</span>
            <span className="display block text-[1.45rem] leading-tight mt-1">{yesterday}</span>
          </span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink/40 group-hover:translate-x-0.5 transition" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      )}

      <div className="mt-auto pt-8 flex justify-center">
        <button onClick={() => setHowto("info")} className="btn btn-ghost px-5 py-2.5 text-sm">
          How it works
        </button>
      </div>

      <HowToPlay
        open={howto !== null}
        cta={howto === "start" ? "Let's go" : "Got it"}
        onClose={() => {
          const wasStart = howto === "start";
          localStorage.setItem(HOWTO_KEY, "1");
          setHowto(null);
          if (wasStart) router.push("/play/1");
        }}
      />
    </>
  );
}
