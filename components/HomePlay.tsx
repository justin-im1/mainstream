"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import Ball from "./Ball";
import { moodForSummary } from "./ResultsView";
import HowToPlay from "./HowToPlay";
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
      {/* Hero: your ball, on a tee on the green */}
      <div className="relative mx-auto mt-3 mb-2 h-44 w-56 grid place-items-center">
        <svg viewBox="0 0 220 60" className="absolute bottom-1 left-0 w-full" aria-hidden>
          <ellipse cx="110" cy="40" rx="100" ry="17" fill="#8fd17f" fillOpacity="0.28" />
          <ellipse cx="110" cy="40" rx="70" ry="11" fill="#8fd17f" fillOpacity="0.3" />
          <ellipse cx="110" cy="38" rx="20" ry="4" fill="#0b1f17" fillOpacity="0.35" />
          {/* tee peg */}
          <path d="M101 22 H119 L113 28 V38 Q110 41 107 38 V28 Z" fill="#ffcd4a" stroke="#0b1f17" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <div className="ms-bob relative -mt-6">
          <Ball mood={done ? moodForSummary(done) : "idle"} size={96} label="Your golf ball" />
        </div>
        {state.kind === "fresh" && (
          <span className="hand absolute -right-8 top-6 rotate-[8deg] text-lg text-coral-soft">
            that&apos;s you!
            <svg viewBox="0 0 40 30" className="absolute -left-7 top-4 w-8" aria-hidden>
              <path d="M36 4 C 26 6, 14 12, 6 24 M6 24 l2 -9 M6 24 l9 -3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </span>
        )}
      </div>

      {/* Live counter + streak */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
      <div className="inline-flex items-center gap-2.5 rounded-full bg-ink/40 ring-1 ring-foam/15 px-4 py-2 text-sm font-semibold">
        <span className="ms-pulse h-2.5 w-2.5 rounded-full bg-coral" />
        {players > 0 ? (
          <span>
            <b className="font-extrabold text-foam tabular-nums">{players.toLocaleString()}</b>{" "}
            <span className="text-foam/75">{players === 1 ? "golfer" : "golfers"} teed off today</span>
          </span>
        ) : (
          <span className="text-foam/80">Be the first on the course today</span>
        )}
      </div>
        {streak >= 2 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sun text-ink px-3 py-2 text-sm font-extrabold whitespace-nowrap">
            <svg viewBox="0 0 12 16" width="10" height="14" aria-hidden>
              <line x1="2" y1="1.5" x2="2" y2="15" stroke="#0b1f17" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M2 1.5 L11 5 L2 8.5 Z" fill="#e8463a" />
            </svg>
            {streak}-day streak
          </span>
        )}
      </div>

      {done ? (
        <div className="ms-rise">
          <div className="rounded-[1.75rem] bg-foam text-ink p-5 sticker text-left">
            <p className="eyebrow text-ink/55">Today you&apos;re {done.tier.article.trim()}</p>
            <p className="display text-[2.4rem] mt-1 text-balance">{done.tier.name}</p>
            {done.rarest && (
              <p className="mt-1.5 font-semibold text-ink/65 leading-snug">
                Rarest shot: you&apos;re in the <b className="text-coral">{done.rarest.result.pct}%</b> who {done.rarest.who}.
              </p>
            )}
            <div className="mt-3 flex items-end justify-between">
              <p className="text-2xl tracking-[0.12em]">{done.emojis}</p>
              <p className="font-extrabold text-ink/60 text-sm">with the crowd {done.withCrowd}/5</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <RippleButton onClick={() => router.push("/results")} className="btn btn-foam py-4 text-lg">
              Your round
            </RippleButton>
            <RippleButton onClick={() => router.push("/share")} className="btn btn-coral py-4 text-lg">
              Share
            </RippleButton>
          </div>
          <p className="mt-6 text-foam/75 font-semibold">
            Next round tees off in <Countdown className="font-extrabold text-foam" />
          </p>
        </div>
      ) : (
        <div className="ms-rise" style={{ animationDelay: "120ms" }}>
          <RippleButton
            onClick={start}
            disabled={state.kind === "loading"}
            className="btn btn-coral w-full py-5 text-[1.7rem]"
          >
            {state.kind === "partway" ? `Keep playing · Hole ${state.next}` : "Tee off"}
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </RippleButton>
          <p className="mt-4 text-foam/70 font-medium">
            5 questions · See how you compare
          </p>
        </div>
      )}

      {yesterday && (
        <Link
          href="/yesterday"
          className="group mt-8 flex items-center gap-3 rounded-2xl bg-ink/40 ring-1 ring-foam/15 px-4 py-3 text-left hover:bg-ink/55 transition"
        >
          <span className="flex-1 min-w-0">
            <span className="eyebrow text-sun block">Yesterday&apos;s results</span>
            <span className="block font-bold text-foam leading-snug mt-0.5">{yesterday}</span>
          </span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-foam/70 group-hover:translate-x-0.5 transition" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      )}

      <div className={`mt-auto ${yesterday ? "pt-4" : "pt-8"} flex items-center justify-center gap-2.5 whitespace-nowrap`}>
        <button
          onClick={() => setHowto("info")}
          className="rounded-full bg-ink/40 ring-1 ring-foam/20 px-4 py-2 text-sm font-bold text-foam hover:bg-ink/60 transition"
        >
          How to play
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
