"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import Droplet, { type Mood } from "./Droplet";
import RippleButton from "./RippleButton";
import RiverMap from "./RiverMap";
import { getProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { TOP_BONUS } from "@/lib/scoring";
import { QUESTIONS_PER_ROUND, TOTAL_ROUNDS } from "@/lib/questions";
import { playSplash } from "@/lib/sound";

export function moodForScore(score: number): Mood {
  if (score >= 300) return "happy";
  if (score >= 200) return "ok";
  if (score >= 120) return "nervous";
  return "shook";
}

function useCountUp(target: number, ms = 1200, delay = 350) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- jump straight to the final value
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / ms));
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay]);
  return v;
}

export default function ResultsView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  const score = useCountUp(s?.totalScore ?? 0);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      router.replace(sum.answered.length === 0 ? "/" : `/play/${sum.answered.length + 1}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    router.prefetch("/share");
    const t = setTimeout(playSplash, 400);
    return () => clearTimeout(t);
  }, [round, router]);

  if (!s) return <div className="flex-1" />;

  const max = QUESTIONS_PER_ROUND * (100 + TOP_BONUS);
  const tops = s.answered.filter((a) => a.result.isTop).length;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between h-10 pr-12">
        <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2 grid place-items-center rounded-full text-foam/70 hover:text-foam">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
        <p className="eyebrow text-foam/60">
          {round === TOTAL_ROUNDS ? "Final round" : `Round ${round}`} · done
        </p>
        <span className="w-8" />
      </div>

      {/* Title reveal */}
      <section className="mt-4 text-center">
        <div className="ms-pop inline-block" style={{ animationDelay: "100ms" }}>
          <Droplet mood={moodForScore(s.totalScore)} size={104} />
        </div>
        <p className="hand mt-2 text-xl text-coral-soft -rotate-2 ms-rise" style={{ animationDelay: "250ms" }}>
          today you are…
        </p>
        <h1 className="display mt-1 text-[3.6rem] ms-rise text-balance" style={{ animationDelay: "350ms" }}>
          {s.title.name}
        </h1>
        <p className="mt-2 font-semibold text-foam/75 ms-rise" style={{ animationDelay: "450ms" }}>
          {s.title.blurb}
        </p>
      </section>

      {/* Score strip */}
      <section className="ms-rise mt-6 rounded-[1.5rem] bg-foam text-ink sticker" style={{ animationDelay: "550ms" }}>
        <div className="grid grid-cols-2 divide-x-2 divide-ink/10">
          <div className="py-3 text-center">
            <p className="display text-[2.6rem] tabular-nums">{score}</p>
            <p className="text-xs font-bold text-ink/55">of {max} points</p>
          </div>
          <div className="py-3 text-center">
            <p className="display text-[2.6rem] tabular-nums">
              {tops}
              <span className="text-2xl text-ink/35">/{QUESTIONS_PER_ROUND}</span>
            </p>
            <p className="text-xs font-bold text-ink/55">#1 answers</p>
          </div>
        </div>
        <div className="border-t-2 border-ink/10 py-2.5 text-center text-[1.9rem] tracking-[0.12em]">{s.emojis}</div>
      </section>

      {/* River map */}
      <section className="mt-7">
        <div className="flex items-baseline justify-between">
          <h2 className="display text-3xl">Your river</h2>
          <span className="hand text-lg text-foam/60">main stream ↔ side streams</span>
        </div>
        <div className="mt-3 rounded-[1.75rem] bg-ink/45 ring-1 ring-foam/10 px-2 py-4">
          <RiverMap items={s.answered} />
        </div>
      </section>

      <RippleButton onClick={() => router.push("/share")} className="btn btn-coral mt-8 w-full py-5 text-2xl">
        Share your river
      </RippleButton>
      <Link href="/yesterday" className="btn btn-foam mt-4 w-full py-3.5 text-lg">
        Yesterday&apos;s results
      </Link>

      <p className="mt-8 text-center font-semibold text-foam/75">
        {round === TOTAL_ROUNDS ? (
          "That was the final round. Thanks for going with the flow."
        ) : (
          <>
            Next river flows in <Countdown className="font-extrabold text-foam" />
          </>
        )}
      </p>
    </div>
  );
}
