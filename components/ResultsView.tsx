"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import Ball, { type Mood } from "./Ball";
import RippleButton from "./RippleButton";
import CourseMap from "./CourseMap";
import Scorecard from "./Scorecard";
import { getProgress } from "@/lib/client-store";
import { summarize, toYou, type RoundSummary } from "@/lib/round-summary";
import { TOTAL_ROUNDS } from "@/lib/questions";
import { playSplash } from "@/lib/sound";

/** The ball's face on the results screen comes from the round's tier. */
export function moodForSummary(s: Pick<RoundSummary, "tier">): Mood {
  return s.tier.mood;
}

function useCountUp(target: number, ms = 1100, delay = 450) {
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
  const rarePct = useCountUp(s?.rarest?.result.pct ?? 0);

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

  if (!s || !s.rarest) return <div className="flex-1" />;

  const rare = s.rarest;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center justify-between h-10 pr-12">
        <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2 grid place-items-center rounded-full text-foam/70 hover:text-foam">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
        <p className="eyebrow text-foam/60">{round === TOTAL_ROUNDS ? "Final round" : `Round ${round}`} · done</p>
        <span className="w-8" />
      </div>

      {/* Your tier */}
      <section className="mt-3 text-center">
        <div className="ms-pop inline-block" style={{ animationDelay: "100ms" }}>
          <Ball mood={moodForSummary(s)} size={92} />
        </div>
        <p className="hand mt-1 text-xl text-coral-soft -rotate-2 ms-rise" style={{ animationDelay: "250ms" }}>
          today you&apos;re…
        </p>
        <h1 className="display text-[3.5rem] mt-1 text-balance ms-pop" style={{ animationDelay: "380ms" }}>
          {s.tier.article ? <span className="text-[0.55em] text-foam/70">a </span> : null}
          {s.tier.name}
        </h1>
        <p className="mt-2 font-semibold text-foam/80 ms-rise" style={{ animationDelay: "480ms" }}>
          {s.tier.line}
        </p>
      </section>

      {/* Scorecard */}
      <section className="ms-rise mt-6 rounded-[1.25rem] bg-foam sticker overflow-hidden" style={{ animationDelay: "580ms" }}>
        <Scorecard items={s.answered} />
      </section>

      {/* Receipts */}
      <section className="ms-rise mt-5 space-y-3" style={{ animationDelay: "680ms" }}>
        <div className="rounded-[1.25rem] bg-ink/45 ring-1 ring-foam/15 p-4">
          <p className="eyebrow text-coral-soft">Your rarest shot</p>
          <p className="display text-[1.65rem] mt-1.5 text-balance">
            You&apos;re in the <span className="text-coral tabular-nums">{rarePct}%</span> who {rare.who}
          </p>
        </div>
        {s.commonest && (
          <div className="rounded-[1.25rem] bg-ink/45 ring-1 ring-foam/15 p-4">
            <p className="eyebrow text-fairway">Right down the fairway</p>
            <p className="font-semibold text-foam/85 mt-1.5 leading-snug">
              Just like <b className="text-foam">{s.commonest.result.pct}%</b> of people, you {toYou(s.commonest.who)}.
            </p>
          </div>
        )}
      </section>

      {/* Course map */}
      <section className="mt-7">
        <div className="flex items-baseline justify-between">
          <h2 className="display text-3xl">Your round</h2>
          <span className="hand text-lg text-foam/60">hole by hole</span>
        </div>
        <div className="mt-3 rounded-[1.75rem] bg-ink/45 ring-1 ring-foam/10 px-2 py-4">
          <CourseMap items={s.answered} />
        </div>
      </section>

      <RippleButton onClick={() => router.push("/share")} className="btn btn-coral mt-8 w-full py-5 text-2xl">
        Share your round
      </RippleButton>
      {round > 1 && (
        <Link href="/yesterday" className="btn btn-foam mt-4 w-full py-3.5 text-lg">
          Yesterday&apos;s results
        </Link>
      )}

      <p className="mt-8 text-center font-semibold text-foam/75">
        {round === TOTAL_ROUNDS ? (
          "That was the final round. Thanks for playing!"
        ) : (
          <>
            Next round tees off in <Countdown className="font-extrabold text-foam" />
          </>
        )}
      </p>
    </div>
  );
}
