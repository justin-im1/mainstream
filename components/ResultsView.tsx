"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCountUp } from "@/lib/useCountUp";
import Countdown from "./Countdown";
import Stripes from "./Stripes";
import { fitStyle } from "@/lib/fit";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { QUESTIONS_PER_ROUND, TOTAL_ROUNDS } from "@/lib/questions";
import { playLand } from "@/lib/sound";

export default function ResultsView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  const rarePct = useCountUp(s?.rarest?.result.pct ?? 0, 1100, 650);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      router.replace(sum.answered.length === 0 ? "/" : `/play/${sum.answered.length + 1}`);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    router.prefetch("/share");
    // tint the browser's top bar orange while you're on your results
    const meta = document.querySelector('meta[name="theme-color"]');
    const before = meta?.getAttribute("content");
    meta?.setAttribute("content", "#ff4d1a");
    const restore = () => before && meta?.setAttribute("content", before);
    const t = setTimeout(playLand, 450);
    return () => {
      clearTimeout(t);
      restore();
    };
  }, [round, router]);

  if (!s || !s.rarest) return <div className="flex-1" />;

  const rare = s.rarest;

  return (
    <div className="flex-1 flex flex-col">
      {/* the whole screen is yours */}
      <div className="you-screen ms-flood" aria-hidden />
      <div className="flex items-center h-10 pr-12">
        <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/60 hover:text-ink">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
        <p className="flex-1 text-center text-[13px] text-ink/60">
          {round === TOTAL_ROUNDS ? "Final day" : `Day ${round}`} · complete
        </p>
      </div>

      {/* Who you are */}
      <section className="mt-12">
        <p className="text-[17px] text-ink/70 ms-rise" style={{ animationDelay: "120ms" }}>
          Today you’re {s.tier.article.trim()}
        </p>
        <h1 className="mega fit uppercase mt-3 ms-rise" style={{ animationDelay: "300ms", ...fitStyle(s.tier.name) }}>
          {s.tier.name}
        </h1>
        <p className="mt-4 text-[19px] text-ink/75 ms-rise" style={{ animationDelay: "420ms" }}>
          {s.tier.line}
        </p>
      </section>

      {/* Your stripes: each answer, split by everyone; orange is you */}
      <section className="mt-10">
        <Stripes rows={s.answered} rowHeight={26} gap={8} showPct animate tone="accent" delay={750} />
        <p className="ms-rise mt-4 text-[13px] text-ink/60" style={{ animationDelay: "800ms" }}>
          With the crowd on {s.withCrowd} of {QUESTIONS_PER_ROUND}. White is you.
        </p>
      </section>

      {/* The rare fact */}
      <section className="ms-rise mt-10" style={{ animationDelay: "640ms" }}>
        <p className="text-[13px] text-ink/60">Your rarest answer</p>
        <p className="display text-[1.9rem] leading-[1.06] mt-2 text-balance">
          You’re in the <span className="text-white tabular-nums">{rarePct}%</span> who {rare.who}.
        </p>
      </section>

      <div className="action-bar action-bar-accent mt-10">
        <RippleButton onClick={() => router.push("/share")} className="btn btn-ink w-full py-[1.1rem] text-[17px]">
          Share your result
        </RippleButton>
        <p className="mt-4 flex justify-between text-[13px] text-ink/65">
          {round > 1 ? (
            <Link href="/yesterday" className="link">
              Yesterday’s results
            </Link>
          ) : (
            <Link href="/" className="link">
              Home
            </Link>
          )}
          <span>
            {round === TOTAL_ROUNDS ? (
              "That was the final round."
            ) : (
              <>
                New questions in <Countdown className="text-ink" />
              </>
            )}
          </span>
        </p>
      </div>
    </div>
  );
}
