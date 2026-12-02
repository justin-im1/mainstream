"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import Dot, { type Mood } from "./Dot";
import MiniCrowd from "./MiniCrowd";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { summarize, toYou, type RoundSummary } from "@/lib/round-summary";
import { QUESTIONS_PER_ROUND, TOTAL_ROUNDS } from "@/lib/questions";
import { levelFor } from "@/lib/scoring";
import { playLand } from "@/lib/sound";

/** Your dot's face on the results screen comes from the round's role. */
export function moodForSummary(s: Pick<RoundSummary, "tier">): Mood {
  return s.tier.mood;
}

function useCountUp(target: number, ms = 1100, delay = 650) {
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
    const t = setTimeout(playLand, 450);
    return () => clearTimeout(t);
  }, [round, router]);

  if (!s || !s.rarest) return <div className="flex-1" />;

  const rare = s.rarest;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center h-10 pr-12">
        <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/50 hover:text-ink">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
        <p className="flex-1 text-center eyebrow text-ink/45">
          {round === TOTAL_ROUNDS ? "Final round" : `Round ${round}`} · complete
        </p>
      </div>

      {/* Your role */}
      <section className="mt-8">
        <div className="flex items-end justify-between">
          <p className="hand text-xl text-accent -rotate-1 ms-rise" style={{ animationDelay: "150ms" }}>
            today you&apos;re {s.tier.article.trim()}…
          </p>
          <div className="ms-pop -mb-1" style={{ animationDelay: "350ms" }}>
            <Dot mood={moodForSummary(s)} size={72} />
          </div>
        </div>
        <h1 className="display text-[4.4rem] leading-[0.9] mt-3 text-balance ms-rise" style={{ animationDelay: "250ms" }}>
          {s.tier.name}
        </h1>
        <p className="mt-3 text-lg text-ink/65 ms-rise" style={{ animationDelay: "400ms" }}>
          {s.tier.line}
        </p>
      </section>

      {/* Your five, as tiny crowds */}
      <section className="card ms-rise mt-8 px-5 pt-5 pb-4" style={{ animationDelay: "500ms" }}>
        <div className="flex justify-between">
          {s.answered.map((a) => (
            <div key={a.questionId} className="flex flex-col items-center gap-1.5">
              <MiniCrowd result={a.result} size={50} />
              <span className="display text-[1.2rem] tabular-nums leading-none">{a.result.pct}%</span>
            </div>
          ))}
        </div>
        <p className="mt-4 pt-3 border-t border-ink/10 text-sm text-ink/55 flex justify-between">
          <span>
            With the crowd on <b className="text-ink font-semibold">{s.withCrowd}</b> of {QUESTIONS_PER_ROUND}
          </span>
          <span>{s.emojis}</span>
        </p>
      </section>

      {/* Receipts */}
      <section className="ms-rise mt-8 space-y-6" style={{ animationDelay: "620ms" }}>
        <div>
          <p className="eyebrow text-accent">Your rarest answer</p>
          <p className="display text-[2rem] mt-2 text-balance">
            You&apos;re in the <span className="text-accent tabular-nums">{rarePct}%</span> who {rare.who}.
          </p>
        </div>
        {s.commonest && (
          <div>
            <p className="eyebrow text-ink/45">Your most normal answer</p>
            <p className="mt-2 text-[17px] text-ink/75 leading-snug">
              Just like <b className="text-ink font-semibold">{s.commonest.result.pct}%</b> of people, you {toYou(s.commonest.who)}.
            </p>
          </div>
        )}
      </section>

      {/* Every answer */}
      <section className="mt-9">
        <h2 className="display text-[1.9rem]">Your answers</h2>
        <ul className="mt-3 divide-y divide-ink/10 border-y border-ink/10">
          {s.answered.map((a) => {
            const level = levelFor(a.result);
            return (
              <li key={a.questionId} className="flex items-center gap-3 py-3">
                <span className="text-xl w-7 text-center" aria-hidden>
                  {a.emoji}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block truncate font-semibold">{a.label}</span>
                  <span className="block truncate text-xs text-ink/50">{a.prompt}</span>
                </span>
                <span className="text-right">
                  <span className="block display text-[1.3rem] tabular-nums leading-none">{a.result.pct}%</span>
                  <span className="block text-[11px] text-ink/50 mt-0.5" title={level.name}>
                    {level.emoji} same as you
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <RippleButton onClick={() => router.push("/share")} className="btn btn-accent mt-9 w-full py-[1.15rem] text-xl">
        Share your result
      </RippleButton>
      {round > 1 && (
        <Link href="/yesterday" className="btn btn-ghost mt-3 w-full py-3.5">
          Yesterday&apos;s results
        </Link>
      )}

      <p className="mt-7 text-center text-sm text-ink/55">
        {round === TOTAL_ROUNDS ? (
          "That was the final round. Thanks for playing."
        ) : (
          <>
            New questions in <Countdown className="font-semibold text-ink" />
          </>
        )}
      </p>
    </div>
  );
}
