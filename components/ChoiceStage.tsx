"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { bandHeights, GAP } from "./Bands";
import { buildGroups } from "@/lib/groups";
import type { Question } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";
import { buzz, playLand, playTap } from "@/lib/sound";

type ChoiceQuestion = Exclude<Question, { kind: "slider" }>;

/** How tall the chart settles once the crowd is in. */
const revealHeight = () => {
  // on wide screens the game lives in a scrolling stage that is shorter than the window
  const stage = document.querySelector("main");
  const h = Math.min(window.innerHeight, stage?.clientHeight || window.innerHeight);
  // short screens get a slightly shorter chart, so the verdict fits without scrolling the header away
  return Math.min(h * (h < 720 ? 0.36 : 0.4), 380);
};

/**
 * The answers are the chart. Before you pick, each answer is an equal band
 * that runs to the bottom of the screen. Tap one and it floods blue; when
 * the votes come back, every band grows or shrinks to its real share in place.
 */
export default function ChoiceStage({
  question,
  picked,
  result,
  onPick,
  onDone,
}: {
  question: ChoiceQuestion;
  picked: string | null;
  result: AnswerResult | null;
  onPick: (answer: string) => void;
  onDone: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  /** Stage height in px once frozen (null while it is still flexing to fill the screen). */
  const [stageH, setStageH] = useState<number | null>(null);
  const [split, setSplit] = useState(false);
  const [count, setCount] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const n = question.options.length;
  const groups = useMemo(() => (result ? buildGroups(question, result) : null), [question, result]);
  const you = groups?.find((g) => g.isYou);

  // Freeze the flexible layout into pixels the moment you pick, so it can animate.
  useLayoutEffect(() => {
    if (picked && stageH === null && stageRef.current) setStageH(stageRef.current.getBoundingClientRect().height);
  }, [picked, stageH]);

  // Votes are in: resize everything to the real split.
  useEffect(() => {
    if (!result || stageH === null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = you?.pct ?? 0;
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: jump to the end state
      setSplit(true);
      setStageH(revealHeight());
      setCount(target);
      onDoneRef.current();
      return;
    }
    const raf1 = requestAnimationFrame(() => {
      setSplit(true);
      setStageH(revealHeight());
    });
    let raf = 0;
    const start = performance.now() + 120;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / 900));
      setCount(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const land = setTimeout(() => {
      playLand();
      buzz(14);
    }, 850);
    const done = setTimeout(() => onDoneRef.current(), 950);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf);
      clearTimeout(land);
      clearTimeout(done);
    };
    // stageH is read once to know the layout is frozen; it changes as part of this animation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, you]);

  const frozen = stageH !== null;
  const evenH = frozen ? (stageH - GAP * (n - 1)) / n : 0;
  const finalH = split && groups && frozen ? bandHeights(groups, result!.total, stageH) : null;

  return (
    <div
      ref={stageRef}
      className={`bleed mt-8 flex flex-col ${frozen ? "" : "flex-1 min-h-[18rem]"} ${split ? "" : "-mb-[max(1.5rem,env(safe-area-inset-bottom))]"}`}
      style={{
        gap: GAP,
        height: frozen ? stageH : undefined,
        transition: "height 900ms cubic-bezier(.75,0,.2,1)",
      }}
      role={split ? "img" : "group"}
      aria-label={split && groups ? groups.map((g) => `${g.label}: ${g.pct}%${g.label === picked ? " (you)" : ""}`).join(", ") : question.prompt}
    >
      {question.options.map((opt, i) => {
        const g = groups?.[i];
        const mine = picked === opt;
        const h = finalH ? finalH[i] : frozen ? evenH : undefined;
        const tight = split && (h ?? 99) < 46;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => {
              if (picked) return;
              playTap();
              buzz(8);
              onPick(opt);
            }}
            disabled={!!picked}
            aria-pressed={mine}
            className={`band group relative overflow-hidden bg-ink text-left ${frozen ? "" : "flex-1"} ms-band-in`}
            style={{
              height: h,
              animationDelay: `${80 + i * 70}ms`,
              transition: "height 900ms cubic-bezier(.75,0,.2,1)",
            }}
          >
            {/* the blue flood when this one is yours */}
            <span
              aria-hidden
              className="absolute inset-0 bg-accent origin-left"
              style={{
                transform: mine ? "scaleX(1)" : "scaleX(0)",
                transition: "transform 600ms cubic-bezier(.7,0,.2,1)",
              }}
            />
            <span className="gutter relative h-full flex items-center justify-between gap-4">
              <span
                className={`min-w-0 flex items-center font-[560] tracking-[-0.025em] leading-[1.05] transition-[font-size,color] duration-700 ${
                  mine ? "text-on-accent" : picked ? "text-paper/70" : "text-paper"
                }`}
                style={{ fontSize: split ? (tight ? 13 : 15) : n <= 2 ? 30 : 24 }}
              >
                {/* a long answer may clamp, but the "You" tag beside it never gets cut off */}
                <span className={`min-w-0 ${split ? "line-clamp-2" : ""}`}>{opt}</span>
                {mine && (
                  <span
                    className="eyebrow ml-2.5 shrink-0 text-on-accent/85 ms-appear"
                    style={{ fontSize: split ? 11 : 12, animationDelay: "300ms" }}
                  >
                    You
                  </span>
                )}
              </span>
              {g &&
                (mine ? (
                  <span
                    className="mega text-on-accent shrink-0 transition-opacity duration-300"
                    style={{
                      // big, but never so wide it squeezes the answer next to it
                      fontSize: `min(${Math.max(34, Math.min(n > 2 ? 104 : 132, (h ?? 0) * 0.8))}px, ${n > 2 ? 26 : 32}cqw)`,
                      opacity: split ? 1 : 0,
                      transition: "font-size 900ms cubic-bezier(.75,0,.2,1), opacity 300ms",
                    }}
                  >
                    {count}%
                  </span>
                ) : (
                  <span
                    className={`mega shrink-0 text-paper/80 transition-opacity duration-500 delay-300 ${split ? "opacity-100" : "opacity-0"}`}
                    style={{ fontSize: tight ? 22 : 30 }}
                  >
                    {g.pct}%
                  </span>
                ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
