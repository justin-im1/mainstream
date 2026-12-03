import { forwardRef } from "react";
import YourAnswers from "./YourAnswers";
import Wordmark from "./Wordmark";
import type { RoundSummary } from "@/lib/round-summary";

/** The card is laid out at exactly this size in CSS px, and exported at 3× = 1080×1920 (a story). */
export const STORY_W = 360;
export const STORY_H = 640;
const PAD = 28;

/** Largest size (px) at which the role's longest word fits the card's width. */
function roleSize(name: string): number {
  const longest = Math.max(4, ...name.split(/\s+/).map((w) => w.length));
  return Math.min(74, (STORY_W - PAD * 2) / (longest * 0.46));
}

/**
 * Your day as a story: everything in fixed pixel sizes (no viewport or container units),
 * so the exported image always matches the preview, on any screen.
 */
const StoryCard = forwardRef<HTMLDivElement, { s: RoundSummary; host: string }>(function StoryCard({ s, host }, ref) {
  return (
    <div
      ref={ref}
      className="bg-paper text-ink flex flex-col"
      style={{ width: STORY_W, height: STORY_H, padding: `${PAD + 4}px ${PAD}px ${PAD}px` }}
    >
      <div className="flex items-center justify-between border-b hairline pb-3">
        <Wordmark size="text-[16px]" />
        <span className="meta">Day {s.round}</span>
      </div>

      <div className="mt-8">
        <p className="text-[15px] text-ink/70">Today I’m {s.tier.article.trim()}</p>
        <p className="mega uppercase mt-2 leading-[0.86]" style={{ fontSize: roleSize(`${s.tier.name}.`) }}>
          {s.tier.name}
          <span className="text-accent">.</span>
        </p>
        <p className="mt-3 text-[15px] text-ink/80">{s.tier.line}</p>
      </div>

      {s.rarest && (
        <p className="mt-6 display text-[21px] leading-[1.12] text-balance">
          I’m in the <span className="bg-accent text-on-accent px-[0.18em]">{s.rarest.result.pct}%</span> who {s.rarest.who}.
        </p>
      )}

      <div className="mt-5">
        <YourAnswers items={s.answered} rarestId={s.rarest?.questionId} size="sm" />
      </div>

      {/* where to play: the whole point of posting it */}
      <div className="mt-auto pt-6 flex items-end justify-between gap-4">
        <p className="display text-[20px] leading-[1.05]">
          Are you
          <br />
          mainstream?
        </p>
        <p className="mb-[1px] bg-ink text-paper px-2.5 py-1.5 text-[13px] font-semibold tracking-[-0.01em]">{host}</p>
      </div>
    </div>
  );
});

export default StoryCard;
