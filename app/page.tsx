import Link from "next/link";
import { connection } from "next/server";
import Countdown from "@/components/Countdown";
import Droplet from "@/components/Droplet";
import HomePlay from "@/components/HomePlay";
import Wordmark from "@/components/Wordmark";
import { getRound, TOTAL_ROUNDS } from "@/lib/questions";
import { currentPhase, LAUNCH_DATE, TIMEZONE } from "@/lib/schedule";
import { getPlayerCount } from "@/lib/db";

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

  return (
    <div className="flex-1 flex flex-col text-center">
      <p className="eyebrow text-foam/60 mt-2 h-4">
        {phase.phase === "live" &&
          `${phase.round === TOTAL_ROUNDS ? "Final round" : `Round ${phase.round} of ${TOTAL_ROUNDS}`} · ${roundDateLabel(phase.round)}`}
      </p>

      <header className="mt-5">
        <Wordmark />
        <p className="hand mt-4 text-[1.4rem] text-coral-soft -rotate-2">think like everyone else.</p>
      </header>

      {phase.phase === "live" && (
        <HomePlay round={phase.round} questionIds={questionIds} players={players} />
      )}

      {phase.phase === "before" && (
        <div className="ms-rise mt-10 flex flex-col items-center">
          <div className="ms-bob">
            <Droplet mood="idle" size={90} />
          </div>
          <p className="display text-4xl mt-6">The river opens in</p>
          <p className="display text-6xl text-coral mt-2">
            {phase.daysUntil === 1 ? <Countdown /> : `${phase.daysUntil} days`}
          </p>
          <p className="mt-3 text-foam/70 font-semibold">
            Round 1 drops at midnight {TIMEZONE.split("/")[1]?.replace("_", " ")} time.
          </p>
        </div>
      )}

      {phase.phase === "over" && (
        <div className="ms-rise mt-10 flex flex-col items-center">
          <Droplet mood="cool" size={90} />
          <p className="display text-5xl mt-6">That&apos;s a wrap</p>
          <p className="mt-3 text-foam/75 font-semibold text-balance">
            All {TOTAL_ROUNDS} rounds are done. Thanks for going with the flow.
          </p>
          <Link href="/yesterday" className="btn btn-foam mt-8 px-8 py-4 text-lg">
            See the final results
          </Link>
        </div>
      )}
    </div>
  );
}
