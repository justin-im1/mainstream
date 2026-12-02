"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Countdown from "./Countdown";
import HowToPlay from "./HowToPlay";
import Stripes from "./Stripes";
import { fitStyle } from "@/lib/fit";
import RippleButton from "./RippleButton";
import { getProgress } from "@/lib/client-store";
import { summarize, type RoundSummary } from "@/lib/round-summary";
import { streak as getStreak } from "@/lib/streak";
import { useCountUp } from "@/lib/useCountUp";

const HOWTO_KEY = "ms:seen-howto";

type State =
  | { kind: "loading" }
  | { kind: "fresh" }
  | { kind: "partway"; next: number }
  | { kind: "done"; summary: RoundSummary };

export default function HomePlay({
  round,
  questionIds,
  players,
  yesterday,
}: {
  round: number;
  questionIds: string[];
  players: number;
  /** Teaser from yesterday’s final results, or null on day one */
  yesterday: string | null;
}) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [streak, setStreak] = useState(0);
  const [howto, setHowto] = useState<null | "info" | "start">(null);

  useEffect(() => {
    const p = getProgress(round);
    const next = questionIds.findIndex((id) => !p[id]);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setStreak(getStreak(round));
    if (next === -1) setState({ kind: "done", summary: summarize(round, p) });
    else if (next > 0) setState({ kind: "partway", next: next + 1 });
    else setState({ kind: "fresh" });
    router.prefetch("/play/1");
  }, [round, questionIds, router]);

  function start() {
    if (state.kind === "partway") return router.push(`/play/${state.next}`);
    if (!localStorage.getItem(HOWTO_KEY)) return setHowto("start");
    router.push("/play/1");
  }

  const done = state.kind === "done" ? state.summary : null;
  // tick up the last few percent, so it reads as live rather than counting from zero
  const count = useCountUp(players, 1400, 200, Math.floor(players * 0.94));

  return (
    <>
      {done ? (
        <section className="ms-rise flex-1 flex flex-col justify-center py-10">
          <p className="text-[15px] text-ink/55">Today you’re {done.tier.article.trim()}</p>
          <p className="mega fit uppercase mt-2" style={fitStyle(done.tier.name, "4.6rem")}>{done.tier.name}</p>
          <div className="mt-8">
            <Stripes rows={done.answered} rowHeight={22} gap={7} animate />
          </div>
        </section>
      ) : (
        <section className="flex-1 flex flex-col justify-center py-[min(2.5rem,3dvh)]">
          <p className="flex items-center gap-2 text-[13px] text-ink/50">
            <span className="ms-pulse h-1.5 w-1.5 rounded-full bg-accent" />
            Live today
          </p>
          {players > 0 ? (
            <>
              <p className="mega text-[min(8.5rem,16dvh)] mt-3 tabular-nums" aria-label={`${players.toLocaleString()} people`}>
                {count.toLocaleString()}
              </p>
              <p className="mt-4 text-[17px] text-ink/55">
                {players === 1 ? "person has" : "people have"} answered so far{streak >= 2 ? ` · you’re on a ${streak}-day streak` : ""}.
              </p>
            </>
          ) : (
            <p className="display text-[2.4rem] leading-[1.02] mt-3 text-balance">Nobody has answered yet. Be the first.</p>
          )}

          {yesterday && (
            <Link href="/yesterday" className="group mt-[min(2.5rem,4dvh)] flex items-end justify-between gap-4 border-t hairline pt-4">
              <span className="min-w-0">
                <span className="block text-[13px] text-ink/50">Yesterday’s biggest result</span>
                <span className="display block text-[1.55rem] leading-[1.08] mt-1.5 text-balance">{yesterday}.</span>
              </span>
              <span aria-hidden className="pb-1 text-ink/35 group-hover:text-ink group-hover:translate-x-0.5 transition">→</span>
            </Link>
          )}
        </section>
      )}

      <div className="action-bar">
        {done ? (
          <>
            <RippleButton onClick={() => router.push("/results")} className="btn btn-ink w-full py-[1.1rem] text-[17px]">
              See your results
            </RippleButton>
            <p className="mt-4 flex justify-between text-[13px] text-ink/50">
              <button onClick={() => router.push("/share")} className="link">
                Share
              </button>
              <span>
                New questions in <Countdown className="text-ink" />
              </span>
            </p>
          </>
        ) : (
          <>
            <RippleButton
              onClick={start}
              disabled={state.kind === "loading"}
              className="btn btn-ink w-full py-[1.1rem] text-[17px]"
            >
              {state.kind === "partway" ? `Continue · question ${state.next} of 5` : "Play today’s five"}
            </RippleButton>
            <p className="mt-4 text-center text-[13px]">
              <button onClick={() => setHowto("info")} className="link">
                How it works
              </button>
            </p>
          </>
        )}
      </div>

      <HowToPlay
        open={howto !== null}
        cta={howto === "start" ? "Start" : "Got it"}
        onClose={() => {
          const wasStart = howto === "start";
          localStorage.setItem(HOWTO_KEY, "1");
          setHowto(null);
          if (wasStart) router.push("/play/1");
        }}
      />
    </>
  );
}
