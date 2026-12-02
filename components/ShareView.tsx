"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { shareText, summarize, type RoundSummary } from "@/lib/round-summary";

export default function ShareView({ round }: { round: number }) {
  const router = useRouter();
  const [s, setS] = useState<RoundSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    const sum = summarize(round, getProgress(round));
    if (!sum.complete) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setS(sum);
    setCanShare(typeof navigator.share === "function");
  }, [round, router]);

  if (!s) return <div className="flex-1" />;

  const url = window.location.origin;
  const text = shareText(s, url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function share() {
    try {
      await navigator.share({ text });
    } catch {
      /* user cancelled */
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <h1 className="mt-4 text-center text-3xl font-black">Share your river</h1>
      <p className="mt-1 text-center font-semibold text-foam/70">Screenshot the card or copy the text.</p>

      {/* The card — designed to look good in a screenshot */}
      <div className="ms-rise mt-6 rounded-[2rem] bg-gradient-to-b from-deep via-ocean to-teal p-7 text-center ring-1 ring-white/20 shadow-2xl">
        <p className="text-lg font-black tracking-tight">Mainstream #{s.round}</p>
        <p className="mt-5 text-5xl tracking-[0.15em]">{s.emojis}</p>
        <p className="mt-5 text-3xl font-black">
          {s.title.emoji} {s.title.name}
        </p>
        <p className="mt-1 font-bold text-foam/75">{s.totalScore} points</p>
        <p className="mt-6 text-sm font-bold text-foam/60">{url.replace(/^https?:\/\//, "")}</p>
      </div>

      <pre className="mt-5 whitespace-pre-wrap rounded-2xl bg-black/25 px-4 py-3 text-center font-sans font-bold text-foam/90">
        {text}
      </pre>

      <div className="mt-5 grid gap-3">
        <RippleButton
          onClick={copy}
          className="w-full rounded-full bg-coral py-4 text-xl font-black active:scale-[0.98] transition"
        >
          {copied ? "Copied! ✓" : "Copy to clipboard"}
        </RippleButton>
        {canShare && (
          <RippleButton
            onClick={share}
            className="w-full rounded-full bg-white text-ocean py-4 text-xl font-black active:scale-[0.98] transition"
          >
            Share…
          </RippleButton>
        )}
      </div>

      <div className="mt-6 flex justify-center gap-6 font-bold text-foam/80">
        <Link href="/results" className="underline underline-offset-4">Back to results</Link>
        <Link href="/yesterday" className="underline underline-offset-4">Yesterday</Link>
      </div>
    </div>
  );
}
