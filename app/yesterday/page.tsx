import Link from "next/link";
import { connection } from "next/server";
import Dot from "@/components/Dot";
import YourVerdict from "@/components/YourVerdict";
import { getRound, whoPhrase } from "@/lib/questions";
import { lastFinishedRound } from "@/lib/schedule";
import { getCounts, getPlayerCount } from "@/lib/db";
import { roundStats, superlatives, type Row } from "@/lib/yesterday";

function Histogram({ rows, topN }: { rows: Row[]; topN: number }) {
  const max = Math.max(...rows.map((r) => r.pct), 1);
  return (
    <div className="mt-4">
      <div className="flex items-end gap-1 h-28 pt-5">
        {rows.map((r) => {
          const isTop = r.n === topN;
          return (
            <div key={r.answer} className="flex-1 flex flex-col justify-end h-full">
              <div
                className={`relative w-full rounded-t-[3px] ${isTop ? "bg-ink" : "bg-ink/25"}`}
                style={{ height: `${Math.max(3, (r.pct / max) * 100)}%` }}
                title={`${r.label}: ${r.pct}%`}
              >
                {isTop && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold text-ink tabular-nums">
                    {r.pct}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1.5 border-t border-ink/15 pt-1.5">
        {rows.map((r) => (
          <span key={r.answer} className={`flex-1 text-center text-[11px] tabular-nums ${r.n === topN ? "font-semibold text-ink" : "text-ink/45"}`}>
            {r.tick}
          </span>
        ))}
      </div>
    </div>
  );
}

function BackBar() {
  return (
    <div className="flex items-center h-10 pr-12">
      <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/50 hover:text-ink">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
      <p className="flex-1 text-center eyebrow text-ink/45">Yesterday</p>
    </div>
  );
}

export default async function YesterdayPage() {
  await connection();
  const round = lastFinishedRound();

  if (round === null) {
    return (
      <div className="flex-1 flex flex-col">
        <BackBar />
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="ms-bob">
            <Dot mood="idle" size={92} />
          </div>
          <h1 className="display mt-6 text-5xl">No results yet</h1>
          <p className="mt-3 text-ink/60 text-balance max-w-xs">
            Today&apos;s answers become the first results at midnight. Play now so your answers count.
          </p>
          <Link href="/" className="btn btn-accent mt-8 px-10 py-4 text-xl">
            Play today&apos;s round
          </Link>
        </div>
      </div>
    );
  }

  const ids = getRound(round)!.map((q) => q.id);
  const [counts, players] = await Promise.all([getCounts(ids), getPlayerCount(ids)]);
  const stats = roundStats(round, counts);
  const { landslide, closest, rarest } = superlatives(stats);

  return (
    <div className="flex-1 flex flex-col">
      <BackBar />

      <header className="mt-3">
        <p className="hand text-xl text-accent -rotate-1">yesterday in the crowd…</p>
        <h1 className="display text-[3.6rem] mt-1">Round {round}, <span className="italic">final</span></h1>
        {players > 0 && (
          <p className="mt-2 text-ink/60">
            <b className="font-semibold text-ink tabular-nums">{players.toLocaleString()}</b> people played
          </p>
        )}
      </header>

      {stats.length === 0 ? (
        <p className="mt-10 text-center text-ink/60">Nobody played this round. The room was empty.</p>
      ) : (
        <>
          {/* Your own final verdict, if you played */}
          <YourVerdict round={round} counts={counts} />

          {/* Hero stat */}
          {landslide && (
            <section className="ms-rise mt-7 rounded-[1.75rem] bg-ink text-paper p-6">
              <p className="eyebrow text-paper/50">Landslide</p>
              <p className="display text-[6rem] text-accent leading-none mt-2">{landslide.byCount[0].pct}%</p>
              <p className="display text-[2rem] mt-1 text-balance">{whoPhrase(landslide.q, landslide.byCount[0].answer)}</p>
              <p className="mt-3 text-paper/55">
                {landslide.q.emoji} {landslide.q.prompt}
              </p>
            </section>
          )}

          {/* Superlatives */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {closest && (
              <div className="card !rounded-[1.25rem] p-4">
                <p className="eyebrow text-ink/45">Closest fight</p>
                <p className="display text-[2.1rem] mt-2">
                  {closest.byCount[0].pct}–{closest.byCount[1].pct}
                </p>
                <p className="mt-1 text-sm text-ink/60 leading-snug">
                  {closest.byCount[0].label} vs {closest.byCount[1].label}
                </p>
              </div>
            )}
            {rarest && (
              <div className="card !rounded-[1.25rem] p-4">
                <p className="eyebrow text-accent">Rarest</p>
                <p className="display text-[2.1rem] mt-2">{rarest.r.pct}%</p>
                <p className="mt-1 text-sm text-ink/60 leading-snug">
                  {whoPhrase(rarest.s.q, rarest.r.answer)} 💀
                </p>
              </div>
            )}
          </div>

          {/* Every question */}
          <h2 className="display text-[2.2rem] mt-10">Every question</h2>
          <div className="mt-3 space-y-4">
            {stats.map((s) => {
              const topN = s.byCount[0].n;
              const shown = s.q.kind === "slider" ? s.rows : s.byCount;
              return (
                <section key={s.q.id} className="card p-5">
                  <div className="flex gap-3 items-start">
                    <span className="text-2xl leading-none" aria-hidden>{s.q.emoji}</span>
                    <h3 className="font-semibold text-[17px] leading-tight">{s.q.prompt}</h3>
                  </div>
                  {s.q.kind === "slider" ? (
                    <Histogram rows={s.rows} topN={topN} />
                  ) : (
                  <ul className="mt-4 space-y-2">
                    {shown.map((row) => {
                      const isTop = row.n === topN;
                      return (
                        <li key={row.answer}>
                          <div className="flex justify-between text-sm">
                            <span className={isTop ? "font-semibold text-ink" : "text-ink/65"}>{row.label}</span>
                            <span className={`tabular-nums ${isTop ? "font-semibold text-ink" : "text-ink/55"}`}>{row.pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-ink/[0.07] overflow-hidden">
                            <div className={`h-full rounded-full ${isTop ? "bg-ink" : "bg-ink/30"}`} style={{ width: `${Math.max(1.5, row.pct)}%` }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}

      <Link href="/" className="btn btn-accent mt-9 py-4 text-xl">
        Play today&apos;s round
      </Link>
    </div>
  );
}
