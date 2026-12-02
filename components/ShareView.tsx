"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Dot from "./Dot";
import MiniCrowd from "./MiniCrowd";
import RippleButton from "./RippleButton";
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
        <Link href="/results" aria-label="Back to results" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/50 hover:text-ink">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <p className="flex-1 text-center eyebrow text-ink/45">Share</p>
      </div>

      <p className="hand text-center text-lg text-accent mt-2">screenshot this ↓</p>

      {/* The card */}
      <div className="ms-pop mt-3 rounded-[2rem] bg-ink text-paper overflow-hidden px-7 pt-7 pb-6">
        <div className="flex items-center justify-between">
          <span className="display text-[1.7rem] tracking-[-0.03em]">
            Main<span className="italic">stream</span>
            <span className="text-accent">.</span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">Round {s.round}</span>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">Today I&apos;m {s.tier.article.trim()}</p>
            <p className="display text-[3.4rem] leading-[0.9] mt-2 text-balance">{s.tier.name}</p>
          </div>
          <div className="shrink-0 mb-1">
            <Dot mood={moodForSummary(s)} size={60} />
          </div>
        </div>
        <p className="mt-3 text-paper/65">{s.tier.line}</p>

        <div className="mt-7 flex justify-between rounded-2xl bg-paper px-4 py-4">
          {s.answered.map((a) => (
            <div key={a.questionId} className="flex flex-col items-center gap-1">
              <MiniCrowd result={a.result} size={44} />
              <span className="display text-ink text-[1.05rem] tabular-nums leading-none">{a.result.pct}%</span>
            </div>
          ))}
        </div>

        {s.rarest && (
          <p className="mt-6 display text-[1.55rem] leading-tight text-balance">
            I&apos;m in the <span className="text-accent">{s.rarest.result.pct}%</span> who {s.rarest.who}.
          </p>
        )}

        <div className="mt-6 flex items-center justify-between text-sm text-paper/45">
          <span>How normal are you?</span>
          <span className="font-semibold text-paper/70">{host}</span>
        </div>
      </div>

      <div className="mt-7 grid gap-3">
        <RippleButton onClick={copy} className="btn btn-accent w-full py-4 text-lg">
          {copied ? "Copied!" : "Copy result"}
        </RippleButton>
        {canShare && (
          <RippleButton onClick={() => navigator.share({ text }).catch(() => {})} className="btn btn-ghost w-full py-4 text-lg">
            Share…
          </RippleButton>
        )}
      </div>

      <pre className="mt-5 whitespace-pre-wrap rounded-2xl bg-ink/[0.05] px-4 py-3 text-center font-sans text-sm text-ink/70">
        {text}
      </pre>
    </div>
  );
}
