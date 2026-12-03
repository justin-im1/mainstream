import Link from "next/link";
import { connection } from "next/server";
import Countdown from "@/components/Countdown";
import Page from "@/components/Page";
import HomeStripes from "@/components/HomeStripes";
import HomePlay from "@/components/HomePlay";
import HowToButton from "@/components/HowToButton";
import Headline from "@/components/Headline";
import Wordmark from "@/components/Wordmark";
import { getRound, TOTAL_ROUNDS } from "@/lib/questions";
import { currentPhase, lastFinishedRound, TIMEZONE } from "@/lib/schedule";
import { cachedCounts, cachedPlayerCount } from "@/lib/cached";
import { headline } from "@/lib/yesterday";
import { crowdRows } from "@/lib/crowd";

export default async function Home() {
  await connection(); // depends on today’s date → render per request
  const phase = currentPhase();

  let players = 0;
  let questionIds: string[] = [];
  if (phase.phase === "live") {
    questionIds = getRound(phase.round)!.map((q) => q.id);
    players = await cachedPlayerCount(questionIds);
  }

  // A one-line teaser from yesterday’s final results ("86% left their bed a mess")
  let yesterday: string | null = null;
  const yRound = lastFinishedRound();
  if (yRound !== null && phase.phase === "live") {
    const yIds = getRound(yRound)!.map((q) => q.id);
    try {
      yesterday = headline(crowdRows(yRound, await cachedCounts(yIds)));
    } catch (e) {
      console.error("yesterday teaser failed", e);
    }
  }

  return (
    <Page>
      <div className="flex h-10 items-center">
        <Wordmark />
        <HowToButton />
      </div>

      {phase.phase !== "live" && <Headline />}

      {phase.phase === "live" && (
        <HomePlay round={phase.round} questionIds={questionIds} players={players} yesterday={yesterday} />
      )}

      {phase.phase === "before" && (
        <div className="ms-rise mt-12">
          <HomeStripes />
          <p className="display text-[2.4rem] mt-10">Doors open in</p>
          <p className="mega text-[6rem] mt-2">
            {phase.daysUntil === 1 ? <Countdown /> : `${phase.daysUntil} days`}
          </p>
          <p className="mt-4 text-ink/60">
            Round 1 starts at midnight {TIMEZONE.split("/")[1]?.replace("_", " ")} time.
          </p>
        </div>
      )}

      {phase.phase === "over" && (
        <div className="ms-rise mt-12">
          <HomeStripes />
          <p className="display text-[2.8rem] mt-10">That’s a wrap.</p>
          <p className="mt-3 text-ink/60 text-balance">All {TOTAL_ROUNDS} rounds are done. Thanks for playing.</p>
          <Link href="/yesterday" className="btn btn-ink mt-8 px-8 py-4 text-lg">
            See the final results
          </Link>
        </div>
      )}
    </Page>
  );
}
