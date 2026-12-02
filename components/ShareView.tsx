"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toBlob } from "html-to-image";
import Stripes from "./Stripes";
import Wordmark from "./Wordmark";
import { fitStyle } from "@/lib/fit";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { shareText, summarize, type RoundSummary } from "@/lib/round-summary";

export default function ShareView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  const [imageState, setImageState] = useState<"idle" | "working" | "done">("idle");
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    setOrigin(window.location.origin);
  }, [round, router]);

  if (!s) return <div className="flex-1" />;

  const text = shareText(s, origin);

  /** Turn the card into a PNG and hand it to the phone's share sheet (or download it on desktop). */
  async function shareImage() {
    if (!cardRef.current || !s) return;
    setImageState("working");
    try {
      // export the card as it looks at rest: no entrance animation, no outer margin
      const blob = await toBlob(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        style: { animation: "none", transform: "none", margin: "0", opacity: "1" },
      });
      if (!blob) throw new Error("no image");
      const file = new File([blob], `mainstream-day-${s.round}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${origin}` }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
      setImageState("done");
      setTimeout(() => setImageState("idle"), 2200);
    } catch {
      setImageState("idle");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex items-center h-10 pr-12">
        <Link href="/results" aria-label="Back to results" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/50 hover:text-ink">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <p className="flex-1 text-center text-[13px] text-ink/45">Share</p>
      </div>

      {/* The card: made to be screenshotted */}
      <div ref={cardRef} className="ms-pop mt-6 rounded-[1.75rem] bg-accent text-ink px-7 pt-6 pb-7 [container-type:inline-size]">
        <div className="flex items-baseline justify-between border-b border-ink/15 pb-3">
          <Wordmark onAccent size="text-[17px]" />
          <span className="text-[13px] text-ink/60">Day {s.round}</span>
        </div>

        <div className="mt-8">
          <p className="text-[15px] text-ink/70">Today I’m {s.tier.article.trim()}</p>
          <p className="mega fit uppercase mt-2" style={fitStyle(s.tier.name, "4.6rem")}>{s.tier.name}</p>
        </div>

        <div className="mt-8">
          <Stripes rows={s.answered} rowHeight={20} gap={6} tone="accent" showPct />
        </div>

        {s.rarest && (
          <p className="mt-8 border-t border-ink/15 pt-5 display text-[1.4rem] leading-[1.12] text-balance">
            I’m in the <span className="text-white">{s.rarest.result.pct}%</span> who {s.rarest.who}.
          </p>
        )}

        <p className="mt-6 text-[13px] text-ink/60">How normal are you?</p>
      </div>

      <div className="action-bar">
        <RippleButton
          onClick={shareImage}
          disabled={imageState === "working"}
          className="btn btn-ink w-full py-[1.1rem] text-[17px] disabled:opacity-70"
        >
          {imageState === "working" ? "Making your card…" : imageState === "done" ? "Done" : "Share image"}
        </RippleButton>
        <p className="mt-4 text-center text-[13px]">
          <button onClick={copy} className="link">
            {copied ? "Copied" : "Copy as text"}
          </button>
        </p>
      </div>
    </div>
  );
}
