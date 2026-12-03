"use client";

import BandButton from "@/components/BandButton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { firstTime } from "@/lib/seen";
import Headline from "./Headline";
import { getProgress } from "@/lib/client-store";
import { streak as getStreak } from "@/lib/streak";
import { useCountUp } from "@/lib/useCountUp";


type State =
  | { kind: "fresh" }
  | { kind: "partway"; next: number };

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
  const [state, setState] = useState<State>({ kind: "fresh" });
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const p = getProgress(round);
    const next = questionIds.findIndex((id) => !p[id]);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setStreak(getStreak(round));
    // already played today: your results are the only place to be
    if (next === -1) {
      router.replace("/results");
      return;
    }
    // not finished today (e.g. a tab left open overnight): make sure the home screen shows
    document.documentElement.removeAttribute("data-done");
    if (next > 0) setState({ kind: "partway", next: next + 1 });
    else setState({ kind: "fresh" });
    router.prefetch("/play/1");
  }, [round, questionIds, router]);

  function start() {
    if (state.kind === "partway") return router.push(`/play/${state.next}`);
    router.push("/play/1");
  }

  // tick up the last few percent, so it reads as live rather than counting from zero
  // only on the first look this visit; coming back shows the number as it is
  const firstLook = useRef<boolean | null>(null);
  const [skipCount, setSkipCount] = useState(false);
  useEffect(() => {
    if (firstLook.current === null) firstLook.current = firstTime("home-crowd");
     
    setSkipCount(!firstLook.current);
  }, []);
  const count = useCountUp(players, 1400, 200, Math.floor(players * 0.94), skipCount);

  return (
    // hidden (not removed) for players who already finished today, until the redirect lands
    <div className="home-live contents">
      <Headline />
      <p className="ms-rise mt-5 text-[17px] text-ink/60" style={{ animationDelay: "150ms" }}>
        5 questions a day. See how you compare.
      </p>
        <section className="flex-1 flex flex-col justify-end pt-6 pb-2">
          <div className="flex items-end gap-3 border-t hairline pt-4">
            <p className="mega text-[3.4rem] tabular-nums" aria-label={`${players.toLocaleString()} people`}>
              {count.toLocaleString()}
            </p>
            <p className="pb-[0.55rem] text-[15px] leading-[1.25] text-ink/60">
              {players === 1 ? "person" : "people"} in today’s crowd
              {streak >= 2 ? ` · ${streak}-day streak` : ""}
            </p>
          </div>

          {yesterday && (
            <Link href="/yesterday" className="group mt-[min(2.5rem,4dvh)] flex items-end justify-between gap-4 border-t hairline pt-4">
              <span className="min-w-0">
                <span className="block text-[13px] text-ink/60">Yesterday’s biggest result</span>
                <span className="display block text-[1.55rem] leading-[1.08] mt-1.5 text-balance">{yesterday}.</span>
              </span>
              <span aria-hidden className="pb-1 text-ink/35 group-hover:text-ink group-hover:translate-x-0.5 transition">→</span>
            </Link>
          )}
        </section>

      <div className="action-bar">
        <BandButton onClick={start}>
          {state.kind === "partway" ? `Continue · question ${state.next} of 5` : "Play today’s five"}
        </BandButton>
      </div>
    </div>
  );
}
