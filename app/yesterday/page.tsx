import BandButton from "@/components/BandButton";
import Link from "next/link";
import Page from "@/components/Page";
import { connection } from "next/server";
import YesterdayRecap from "@/components/YesterdayRecap";
import { crowdRows } from "@/lib/crowd";
import { getRound } from "@/lib/questions";
import { currentPhase, lastFinishedRound } from "@/lib/schedule";
import { cachedCounts, cachedPlayerCount } from "@/lib/cached";

export const metadata = { title: "Yesterday" };

function Back() {
  return (
    <div className="flex items-center h-10">
      <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/60 hover:text-ink">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
    </div>
  );
}

function Action() {
  // after the last day there's no "today" to play, so the button just goes home
  const over = currentPhase().phase === "over";
  return (
    <div className="action-bar mt-[min(2.5rem,2.4dvh)]">
      <BandButton href="/">
        {over ? (
          "Back home"
        ) : (
          <>
            <span className="when-not-done">Play today’s five</span>
            <span className="when-done">See today’s result</span>
          </>
        )}
      </BandButton>
    </div>
  );
}

/** One line, always: "YESTERDAY." measures about 3.65em in .mega, so this fills the column. */
function Title() {
  return (
    <h1 className="mega uppercase mt-3 whitespace-nowrap text-[min(calc(100cqw/3.72),7.5rem)]">
      Yesterday<span className="text-accent">.</span>
    </h1>
  );
}

export default async function YesterdayPage() {
  await connection();
  const round = lastFinishedRound();
  const launched = currentPhase().phase !== "before";

  if (round === null) {
    return (
      <Page>
        <Back />
        <header className="mt-[min(1.6rem,2dvh)]">
          <p className="meta">Final results</p>
          <Title />
          <p className="mt-4 text-[17px] text-ink/70 text-balance">
            {launched ? "No results yet. Today’s answers become the first ones at midnight." : "No results yet. The first ones arrive the day after launch."}
          </p>
        </header>
        {launched ? (
          <Action />
        ) : (
          <div className="action-bar mt-[min(2.5rem,2.4dvh)]">
            <BandButton href="/">Back home</BandButton>
          </div>
        )}
      </Page>
    );
  }

  const ids = getRound(round)!.map((q) => q.id);
  const [counts, players] = await Promise.all([cachedCounts(ids), cachedPlayerCount(ids)]);
  const rows = crowdRows(round, counts);

  return (
    <Page>
      <Back />
      <header className="mt-[min(1.6rem,2dvh)]">
        <p className="meta">
          Day {round} · final results{players > 0 && <> · {players.toLocaleString()} played</>}
        </p>
        <Title />
      </header>

      {rows.length === 0 ? (
        <p className="mt-8 text-[17px] text-ink/70">Nobody played this round.</p>
      ) : (
        <YesterdayRecap round={round} counts={counts} rows={rows} />
      )}

      <Action />
    </Page>
  );
}
