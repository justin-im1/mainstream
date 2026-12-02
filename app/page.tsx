import Link from "next/link";
import { connection } from "next/server";
import Countdown from "@/components/Countdown";
import HomeCrowd from "@/components/HomeCrowd";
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
    <div className="flex-1 flex flex-col">
      <p className="eyebrow text-ink/45 mt-3 h-4">
        {phase.phase === "live" &&
          `${phase.round === TOTAL_ROUNDS ? "Final round" : `Round ${phase.round} of ${TOTAL_ROUNDS}`} · ${roundDateLabel(phase.round)}`}
      </p>

      <header className="mt-6">
        <Wordmark />
        <p className="mt-2 text-lg text-ink/60">
          You vs. everyone. <span className="hand text-accent text-xl">{TAGLINE}</span>
        </p>
      </header>

      {phase.phase === "live" && (
        <HomePlay round={phase.round} questionIds={questionIds} players={players} yesterday={yesterday} />
      )}

      {phase.phase === "before" && (
        <div className="ms-rise mt-12">
          <HomeCrowd />
          <p className="display text-[2.6rem] mt-8">Doors open in</p>
          <p className="display text-[4.5rem] text-accent tabular-nums leading-none mt-1">
            {phase.daysUntil === 1 ? <Countdown /> : `${phase.daysUntil} days`}
          </p>
          <p className="mt-4 text-ink/60">
            Round 1 starts at midnight {TIMEZONE.split("/")[1]?.replace("_", " ")} time.
          </p>
        </div>
      )}

      {phase.phase === "over" && (
        <div className="ms-rise mt-12">
          <HomeCrowd mood="cool" />
          <p className="display text-[3.2rem] mt-8">That&apos;s a wrap.</p>
          <p className="mt-3 text-ink/60 text-balance">All {TOTAL_ROUNDS} rounds are done. Thanks for playing.</p>
          <Link href="/yesterday" className="btn btn-ink mt-8 px-8 py-4 text-lg">
            See the final results
          </Link>
        </div>
      )}
    </div>
  );
}
