"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Ball from "./Ball";
import RippleButton from "./RippleButton";
import Scorecard from "./Scorecard";
import { APP_NAME, TAGLINE } from "@/lib/brand";
import { moodForSummary } from "./ResultsView";
import { getProgress } from "@/lib/client-store";
import { shareText, summarize, type RoundSummary } from "@/lib/round-summary";

export default function ShareView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    setCanShare(typeof navigator.share === "function");
    setOrigin(window.location.origin);
  }, [round, router]);

  if (!s) return <div className="flex-1" />;

  const text = shareText(s, origin);
  const host = origin.replace(/^https?:\/\//, "");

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
        <Link href="/results" aria-label="Back to results" className="h-10 w-10 -ml-2 grid place-items-center rounded-full text-foam/70 hover:text-foam">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <p className="flex-1 text-center eyebrow text-foam/60">Share</p>
      </div>

      <p className="hand text-center text-xl text-coral-soft -rotate-1 mt-1">screenshot this ↓</p>

      {/* The card */}
      <div className="ms-pop mt-3 rounded-[2rem] bg-foam text-ink sticker overflow-hidden" style={{ ["--r" as string]: "-1deg" }}>
        <div className="px-6 pt-5 flex items-center justify-between">
          <span className="display text-[2rem] lowercase">{APP_NAME}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink text-foam px-3 py-1 font-extrabold text-sm">
            <svg viewBox="0 0 14 20" width="9" height="13" aria-hidden>
              <line x1="2" y1="1.5" x2="2" y2="19" stroke="#f7f1e3" strokeWidth="2" />
              <path d="M2 1.5 L12.5 5 L2 8.5 Z" fill="#e8463a" />
            </svg>
            Round {s.round}
          </span>
        </div>

        <div className="px-6 mt-4 flex items-center gap-4">
          <div className="shrink-0">
            <Ball mood={moodForSummary(s)} size={64} />
          </div>
          <div>
            <p className="eyebrow text-ink/50">Today I&apos;m {s.tier.article.trim()}</p>
            <p className="display text-[2.3rem] text-balance">{s.tier.name}</p>
          </div>
        </div>
        <p className="px-6 mt-2 font-bold text-ink/65">{s.tier.line}</p>

        <div className="mt-4 mx-4 rounded-xl border-[3px] border-ink overflow-hidden">
          <Scorecard items={s.answered} compact />
        </div>

        {s.rarest && (
          <p className="px-6 mt-4 font-bold leading-snug text-ink/80">
            <span className="eyebrow text-coral block mb-1">Rarest shot</span>
            I&apos;m in the <b className="text-coral">{s.rarest.result.pct}%</b> who {s.rarest.who}.
          </p>
        )}

        <div className="px-6 py-4 mt-1 flex items-center justify-between font-extrabold text-sm">
          <span className="text-ink/55">{TAGLINE}</span>
          <span className="text-ink/55">{host}</span>
        </div>
      </div>

      <div className="mt-7 grid gap-3">
        <RippleButton onClick={copy} className="btn btn-coral w-full py-4 text-xl">
          {copied ? "Copied!" : "Copy result"}
        </RippleButton>
        {canShare && (
          <RippleButton
            onClick={() => navigator.share({ text }).catch(() => {})}
            className="btn btn-foam w-full py-4 text-xl"
          >
            Share…
          </RippleButton>
        )}
      </div>

      <pre className="mt-5 whitespace-pre-wrap rounded-2xl bg-ink/40 ring-1 ring-foam/10 px-4 py-3 text-center font-sans font-semibold text-foam/80 text-sm">
        {text}
      </pre>
    </div>
  );
}
