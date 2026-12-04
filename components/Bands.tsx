"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { buildGroups, type Group } from "@/lib/groups";
import type { Question } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";
import { buzz, playLand, playLaunch } from "@/lib/sound";
import { fitChartHeight } from "@/lib/fit-chart";

export const GAP = 3;
export const MIN_BAND = 34;

/** The thinnest a band gets: a little thinner on short windows, so the whole reveal still fits. */
export const minBand = () => (typeof window !== "undefined" && window.innerHeight < 700 ? 28 : MIN_BAND);

/** Band heights: proportional to people, but never too thin to read. */
export function bandHeights(groups: Group[], total: number, h: number): number[] {
  const MIN_BAND = minBand();
  const room = h - GAP * (groups.length - 1);
  const share = groups.map((g) => (total ? g.count / total : 1 / groups.length));
  const small = share.map((s) => s * room < MIN_BAND);
  const fixed = small.filter(Boolean).length * MIN_BAND;
  const restShare = share.reduce((a, s, i) => a + (small[i] ? 0 : s), 0);
  if (room - fixed <= 0 || restShare <= 0) return groups.map(() => room / groups.length);
  return share.map((s, i) => (small[i] ? MIN_BAND : (s / restShare) * (room - fixed)));
}

/**
 * The screen becomes the chart: it splits into one band per answer, sized by
 * how many people gave it. Yours floods blue and its number counts up.
 */
export default function Bands({
  question,
  result,
  animate = true,
  onDone,
}: {
  question: Question;
  result: AnswerResult;
  animate?: boolean;
  onDone?: () => void;
}) {
  const groups = useMemo(() => buildGroups(question, result), [question, result]);
  const boxRef = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  const [phase, setPhase] = useState<0 | 1 | 2>(0); // 0 even, 1 split, 2 yours floods
  const [count, setCount] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  // as tall as it can be (up to its usual size) while the verdict and Next button still fit on screen
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return setH(420);
    const n = groups.length;
    setH(fitChartHeight(box, box.getBoundingClientRect().height, Math.max(150, n * minBand() + (n - 1) * GAP)));
  }, [groups.length]);

  const you = groups.find((g) => g.isYou);

  useEffect(() => {
    if (!h) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: jump straight to the end state
      setPhase(2);
      setCount(you?.pct ?? 0);
      onDoneRef.current?.();
      return;
    }
    playLaunch();
    const timers = [
      setTimeout(() => setPhase(1), 380),
      setTimeout(() => {
        setPhase(2);
        playLand();
        buzz(14);
      }, 1300),
      setTimeout(() => onDoneRef.current?.(), 1950),
    ];
    // count your number up while your band floods
    let raf = 0;
    const start = performance.now() + 1300;
    const target = you?.pct ?? 0;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / 650));
      setCount(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, [h, animate, you]);

  const finalH = h ? bandHeights(groups, result.total, h) : [];
  const evenH = h ? (h - GAP * (groups.length - 1)) / groups.length : 0;

  return (
    <div
      ref={boxRef}
      className="bleed flex flex-col ms-wipe"
      style={{ height: h || "min(46dvh, 420px)", gap: GAP }}
      role="img"
      aria-label={groups.map((g) => `${g.label}: ${g.pct}%${g.isYou ? " (you)" : ""}`).join(", ")}
    >
      {h > 0 &&
        groups.map((g, i) => {
          const bh = phase === 0 ? evenH : finalH[i];
          const big = g.isYou;
          const tight = bh < 46;
          return (
            <div
              key={g.key}
              className="relative overflow-hidden bg-ink text-paper"
              style={{ height: bh, transition: "height 900ms cubic-bezier(.75,0,.2,1)" }}
            >
              {big && (
                <div
                  className="absolute inset-0 bg-accent origin-left"
                  style={{
                    transform: phase === 2 ? "scaleX(1)" : "scaleX(0)",
                    transition: "transform 650ms cubic-bezier(.7,0,.2,1)",
                  }}
                />
              )}
              <div className="gutter relative h-full flex items-center justify-between gap-4">
                <span
                  className={`min-w-0 truncate ${tight ? "text-[13px]" : "text-[15px]"} font-medium ${
                    big && phase === 2 ? "text-on-accent" : "text-paper/75"
                  } transition-colors duration-500`}
                >
                  {g.label}
                </span>
                {big ? (
                  <span
                    className="mega text-on-accent"
                    style={{
                      fontSize: Math.max(34, Math.min(132, bh * 0.82)),
                      opacity: phase === 2 ? 1 : 0,
                      transition: "opacity 300ms",
                    }}
                  >
                    {count}%
                  </span>
                ) : (
                  <span
                    className={`mega text-paper/80 transition-opacity duration-500 ${phase >= 1 ? "opacity-100" : "opacity-0"}`}
                    style={{ fontSize: tight ? 22 : 30 }}
                  >
                    {g.pct}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
