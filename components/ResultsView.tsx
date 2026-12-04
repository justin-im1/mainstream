"use client";

import BandButton from "./BandButton";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toBlob } from "html-to-image";
import { useCountUp } from "@/lib/useCountUp";
import Countdown from "./Countdown";
import StoryCard, { STORY_H, STORY_W } from "./StoryCard";
import YourAnswers from "./YourAnswers";
import { fitStyle } from "@/lib/fit";
import { getProgress, hasStarted } from "@/lib/client-store";
import { shareText, summarize, type RoundSummary } from "@/lib/round-summary";
import { TOTAL_ROUNDS } from "@/lib/questions";
import { playResult } from "@/lib/sound";
import { firstTime } from "@/lib/seen";

export default function ResultsView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  // flips at midnight: the next round is out, so the page points you to it
  const [nextLive, setNextLive] = useState(false);
  const [origin, setOrigin] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  // browsers with no share sheet (e.g. Firefox on desktop) get no Share button at all
  const [canShare, setCanShare] = useState(false);
  // the reveal (count-up, rows rising in, the "land" sound) plays on your first look this visit only
  const firstLook = useRef<boolean | null>(null);
  const [animate, setAnimate] = useState(true);
  const rarePct = useCountUp(s?.rarest?.result.pct ?? 0, 1100, 650, 0, !animate);
  const cardRef = useRef<HTMLDivElement>(null);
  // the story image, made in the background so the share sheet opens the instant you tap
  const imageRef = useRef<File | null>(null);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      // started but not finished: back to your next question; never started: home
      router.replace(hasStarted(round) ? "/play" : "/");
      return;
    }
    if (firstLook.current === null) firstLook.current = firstTime(`results:${round}`);
     
    setAnimate(firstLook.current);
    setS(sum);
    setOrigin(window.location.origin);
    setCanShare(typeof navigator.share === "function");
    if (!firstLook.current) return;
    const t = setTimeout(playResult, 450);
    return () => clearTimeout(t);
  }, [round, router]);

  // Render the story card to a PNG once the page has settled.
  useEffect(() => {
    if (!s || !origin || !canShare) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const node = cardRef.current;
        if (!node) return;
        const blob = await toBlob(node, { width: STORY_W, height: STORY_H, pixelRatio: 3, cacheBust: true });
        if (blob && !cancelled) imageRef.current = new File([blob], `mainstream-day-${s.round}.png`, { type: "image/png" });
      } catch {
        /* no image: sharing falls back to text */
      }
    }, 1400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [s, origin, canShare]);

  function flash(text: string) {
    setNote(text);
    setTimeout(() => setNote(null), 2200);
  }

  /** One tap: the phone's own share sheet, with your story image and the link. */
  async function share() {
    if (!s || sharing) return;
    setSharing(true);
    const text = shareText(s, origin);
    const file = imageRef.current;
    try {
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: origin });
      } else {
        await navigator.share({ text });
      }
    } catch (e) {
      // closing the share sheet isn't an error; if sharing itself failed, copy instead
      if ((e as Error)?.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(text);
          flash("Copied your result ✓");
        } catch {
          /* nothing else to try */
        }
      }
    } finally {
      setSharing(false);
    }
  }

  if (!s || !s.rarest) return <div className="flex-1" />;

  const rare = s.rarest;

  return (
    <div className={`flex-1 flex flex-col ${animate ? "" : "no-anim"}`}>
      {/* Who you are. Spacing and type scale with the screen's height, so the whole page fits on one screen. */}
      <section className="pt-[min(1.6rem,1.6dvh)]">
        <p className="text-[17px] text-ink/70 ms-rise pr-24" style={{ animationDelay: "120ms" }}>
          Today you’re {s.tier.article.trim()}
        </p>
        <h1 className="mega fit uppercase mt-3 ms-rise" style={{ animationDelay: "300ms", ...fitStyle(`${s.tier.name}.`, "min(5.6rem, 10dvh)") }}>
          {s.tier.name}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-[min(1rem,1.6dvh)] text-[min(19px,2.6dvh)] text-ink/80 ms-rise" style={{ animationDelay: "420ms" }}>
          {s.tier.line}
        </p>
      </section>

      {/* The rare fact: the line people screenshot, so it sits right under who you are */}
      <section className="ms-rise mt-[min(2.25rem,2.9dvh)]" style={{ animationDelay: "560ms" }}>
        <p className="meta">Your rarest answer</p>
        <p className="display text-[min(1.75rem,3.9dvh)] leading-[1.06] mt-2 text-balance">
          You’re in the <span className="tabular-nums bg-accent text-on-accent px-[0.18em] [box-decoration-break:clone]">{rarePct}%</span> who {rare.who}.
        </p>
      </section>

      {/* All five, as plain sentences */}
      <section className="mt-[min(2.25rem,2.9dvh)]">
        <p className="meta ms-rise mb-2" style={{ animationDelay: "640ms" }}>
          All your answers
        </p>
        <YourAnswers items={s.answered} rarestId={rare.questionId} animate />
      </section>

      {/* not shown, but still ticking: at midnight the page switches to "New questions are live" */}
      {!nextLive && round < TOTAL_ROUNDS && (
        <span hidden>
          <Countdown onZero={() => setNextLive(true)} />
        </span>
      )}

      {/* the bottom bar only when it has something in it: no share sheet in this browser and no new day yet means none */}
      {(canShare || nextLive || note) && (
        <div className="action-bar mt-[min(2.5rem,2.4dvh)] !pt-[min(1.75rem,2.6dvh)]">
          {(note || nextLive) && (
            <p className="action-meta">
              {note ? (
                <span className="font-medium text-ink">{note}</span>
              ) : (
                <>
                  {canShare && (
                    <button onClick={share} className="link">
                      Share today’s result
                    </button>
                  )}
                  <span className="font-semibold text-ink">New questions are live</span>
                </>
              )}
            </p>
          )}
          {nextLive ? (
            <BandButton onClick={() => router.replace("/")}>Play Day {round + 1}</BandButton>
          ) : (
            canShare && (
              // pressed is set, so the tap goes straight to the share sheet (no fill delay)
              <BandButton onClick={share} pressed={sharing} icon="share">
                Share your result
              </BandButton>
            )
          )}
        </div>
      )}

      {/* the story image is drawn from this card, kept off screen */}
      {canShare && (
        <div aria-hidden className="fixed top-0 left-[-10000px] pointer-events-none">
          <StoryCard ref={cardRef} s={s} host={origin.replace(/^https?:\/\//, "")} />
        </div>
      )}
    </div>
  );
}
