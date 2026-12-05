import { connection } from "next/server";
import Page from "@/components/Page";
import HomePlay from "@/components/HomePlay";
import LaunchCountdown from "@/components/LaunchCountdown";
import BandButton from "@/components/BandButton";
import HowToButton from "@/components/HowToButton";
import PrivacyLink from "@/components/PrivacyLink";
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

      {/* Before launch: same layout as the live home, with the countdown where the crowd count goes */}
      {phase.phase === "before" && (
        <>
          <p className="ms-rise mt-5 text-[17px] text-ink/60" style={{ animationDelay: "150ms" }}>
            5 questions a day. See how you compare.
          </p>
          <section className="flex-1 flex flex-col justify-end pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="border-t hairline pt-4">
              <p className="meta">First five drop in</p>
              <p className="mega text-[3.4rem] tabular-nums mt-2">
                {phase.daysUntil === 1 ? <LaunchCountdown /> : `${phase.daysUntil} days`}
              </p>
              <p className="mt-2 text-[15px] text-ink/60">Midnight, {TIMEZONE.split("/")[1]?.replace("_", " ")} time.</p>
            </div>
            <div className="mt-6 -mb-[0.85rem] -mx-[var(--gutter)]">
              <PrivacyLink />
            </div>
          </section>
        </>
      )}

      {/* After the last day */}
      {phase.phase === "over" && (
        <>
          <p className="ms-rise mt-5 text-[17px] text-ink/60 text-balance" style={{ animationDelay: "150ms" }}>
            That’s a wrap: all {TOTAL_ROUNDS} days are done. Thanks for playing.
          </p>
          <div className="action-bar !pt-3">
            <PrivacyLink />
            <BandButton href="/yesterday">See the final results</BandButton>
          </div>
        </>
      )}
    </Page>
  );
}
