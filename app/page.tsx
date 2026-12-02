import Link from "next/link";
import { connection } from "next/server";
import HomeRiver from "@/components/HomeRiver";
import DiveInButton from "@/components/DiveInButton";
import { getRound, TOTAL_ROUNDS } from "@/lib/questions";
import { currentPhase, TIMEZONE } from "@/lib/schedule";
import { getPlayerCount } from "@/lib/db";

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
    <div className="flex-1 flex flex-col items-center text-center">
      <header className="ms-rise mt-6">
        <h1 className="text-5xl font-black tracking-tight">Mainstream</h1>
        <p className="mt-1 text-lg font-semibold text-foam/80">Go with the flow.</p>
      </header>

      <div className="w-full mt-1 mb-4 max-w-[17rem]">
        <HomeRiver />
      </div>

      {phase.phase === "live" && (
        <div className="w-full ms-rise" style={{ animationDelay: "120ms" }}>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-foam/70">
            {phase.round === TOTAL_ROUNDS ? "Final round" : "Today's round"}
          </p>
          <p className="text-4xl font-black">Round #{phase.round}</p>
          <p className="mt-2 mb-6 text-foam/85 font-semibold">
            {players > 0 ? (
              <>
                <span className="text-white font-black">{players.toLocaleString()}</span>{" "}
                {players === 1 ? "person has" : "people have"} played today
              </>
            ) : (
              "Be the first drop in today's river"
            )}
          </p>
          <DiveInButton round={phase.round} questionIds={questionIds} />
          <p className="mt-4 text-sm text-foam/70">
            5 questions. Give the most common answer.
          </p>
        </div>
      )}

      {phase.phase === "before" && (
        <div className="ms-rise">
          <p className="text-3xl font-black">Round #1 drops soon</p>
          <p className="mt-2 text-foam/80 font-semibold">
            {phase.daysUntil === 1 ? "Tomorrow" : `In ${phase.daysUntil} days`} at midnight (
            {TIMEZONE.split("/")[1]?.replace("_", " ")} time).
          </p>
        </div>
      )}

      {phase.phase === "over" && (
        <div className="ms-rise">
          <p className="text-3xl font-black">That&apos;s a wrap 🌊</p>
          <p className="mt-2 text-foam/80 font-semibold">All {TOTAL_ROUNDS} rounds are done. Thanks for going with the flow.</p>
        </div>
      )}

      <Link
        href="/yesterday"
        className="mt-6 inline-block rounded-full border-2 border-white/25 px-5 py-2.5 font-bold text-foam hover:bg-white/10 transition"
      >
        {phase.phase === "over" ? "See the final results →" : "Yesterday's results →"}
      </Link>
    </div>
  );
}
