import Link from "next/link";
import { connection } from "next/server";
import Countdown from "@/components/Countdown";
import Ball from "@/components/Ball";
import HomePlay from "@/components/HomePlay";
import Wordmark from "@/components/Wordmark";
import { TAGLINE } from "@/lib/brand";
import { getRound, TOTAL_ROUNDS } from "@/lib/questions";
import { currentPhase, lastFinishedRound, LAUNCH_DATE, TIMEZONE } from "@/lib/schedule";
import { getCounts, getPlayerCount } from "@/lib/db";
import { headline, roundStats } from "@/lib/yesterday";

function roundDateLabel(round: number): string {
  const [y, m, d] = LAUNCH_DATE.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + round - 1, 12));
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

export default async function Home() {
  await connection(); // depends on today's date → render per request
  const phase = currentPhase();

  let players = 0;
  let questionIds: string[] = [];
  if (phase.phase === "live") {
    questionIds = getRound(phase.round)!.map((q) => q.id);
    players = await getPlayerCount(questionIds);
  }

  // A one-line teaser from yesterday's final results ("86% left their bed a mess")
  let yesterday: string | null = null;
  const yRound = lastFinishedRound();
  if (yRound !== null && phase.phase === "live") {
    const yIds = getRound(yRound)!.map((q) => q.id);
    try {
      yesterday = headline(roundStats(yRound, await getCounts(yIds)));
    } catch (e) {
      console.error("yesterday teaser failed", e);
    }
  }

  return (
    <div className="flex-1 flex flex-col text-center">
      <p className="eyebrow text-foam/60 mt-2 h-4">
        {phase.phase === "live" &&
          `${phase.round === TOTAL_ROUNDS ? "Final round" : `Round ${phase.round} of ${TOTAL_ROUNDS}`} · ${roundDateLabel(phase.round)}`}
      </p>

      <header className="mt-5">
        <Wordmark />
        <p className="hand mt-4 text-[1.4rem] text-coral-soft -rotate-2">{TAGLINE}</p>
      </header>

      {phase.phase === "live" && (
        <HomePlay round={phase.round} questionIds={questionIds} players={players} yesterday={yesterday} />
      )}

      {phase.phase === "before" && (
        <div className="ms-rise mt-10 flex flex-col items-center">
          <div className="ms-bob">
            <Ball mood="idle" size={90} />
          </div>
          <p className="display text-4xl mt-6">The course opens in</p>
          <p className="display text-6xl text-coral mt-2">
            {phase.daysUntil === 1 ? <Countdown /> : `${phase.daysUntil} days`}
          </p>
          <p className="mt-3 text-foam/70 font-semibold">
            Round 1 tees off at midnight {TIMEZONE.split("/")[1]?.replace("_", " ")} time.
          </p>
        </div>
      )}

      {phase.phase === "over" && (
        <div className="ms-rise mt-10 flex flex-col items-center">
          <Ball mood="cool" size={90} />
          <p className="display text-5xl mt-6">That&apos;s a wrap</p>
          <p className="mt-3 text-foam/75 font-semibold text-balance">
            All {TOTAL_ROUNDS} rounds are done. Thanks for playing.
          </p>
          <Link href="/yesterday" className="btn btn-foam mt-8 px-8 py-4 text-lg">
            See the final results
          </Link>
        </div>
      )}
    </div>
  );
}
