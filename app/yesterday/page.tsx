import BandButton from "@/components/BandButton";
import Link from "next/link";
import Page from "@/components/Page";
import { connection } from "next/server";
import YourVerdict from "@/components/YourVerdict";
import { getRound, whoPhrase } from "@/lib/questions";
import { lastFinishedRound } from "@/lib/schedule";
import { getCounts, getPlayerCount } from "@/lib/db";
import { roundStats, superlatives, type Row } from "@/lib/yesterday";

export const metadata = { title: "Yesterday" };

function Histogram({ rows, topN }: { rows: Row[]; topN: number }) {
  const max = Math.max(...rows.map((r) => r.pct), 1);
  return (
    <div className="mt-5">
      <div className="flex items-end gap-1 h-24 pt-5">
        {rows.map((r) => {
          const isTop = r.n === topN;
          return (
            <div key={r.answer} className="flex-1 flex flex-col justify-end h-full">
              <div
                className={`relative w-full ${isTop ? "bg-ink" : "bg-ink/20"}`}
                style={{ height: `${Math.max(3, (r.pct / max) * 100)}%` }}
                title={`${r.label}: ${r.pct}%`}
              >
                {isTop && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[12px] text-ink tabular-nums">{r.pct}%</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1.5 border-t hairline pt-1.5">
        {rows.map((r, i) => {
          // label only the ends and the most common value, so the axis never crowds
          const show = i === 0 || i === rows.length - 1 || r.n === topN;
          return (
            <span key={r.answer} className={`flex-1 text-center text-[11px] tabular-nums whitespace-nowrap ${r.n === topN ? "text-ink" : "text-ink/40"}`}>
              {show ? r.tick : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <div className="relative flex items-center justify-center h-10 px-12">
      <Link href="/" aria-label="Back to home" className="absolute left-0 h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/60 hover:text-ink">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
      <p className="meta">Yesterday</p>
    </div>
  );
}

export default async function YesterdayPage() {
  await connection();
  const round = lastFinishedRound();

  if (round === null) {
    return (
      <Page>
        <TopBar />
        <div className="flex-1 flex flex-col justify-center">
          <h1 className="display text-[3.2rem] leading-[0.95]">No results yet.</h1>
          <p className="mt-3 text-[17px] text-ink/60 text-balance">
            Today’s answers become the first results at midnight.
          </p>
        </div>
        <div className="action-bar">
          <BandButton href="/">
            <span className="when-not-done">Play today’s five</span>
            <span className="when-done">See today’s result</span>
          </BandButton>
        </div>
      </Page>
    );
  }

  const ids = getRound(round)!.map((q) => q.id);
  const [counts, players] = await Promise.all([getCounts(ids), getPlayerCount(ids)]);
  const stats = roundStats(round, counts);
  const { landslide, closest, rarest } = superlatives(stats);

  return (
    <Page>
      <TopBar />

      <header className="mt-10">
        <p className="meta">Day {round} · final results</p>
        <h1 className="mega uppercase mt-3 text-[min(calc(100cqw/2.55),15dvh)] leading-[0.86]">
          Yester
          <br />
          day<span className="text-accent">.</span>
        </h1>
        {players > 0 && (
          <p className="mt-3 text-[15px] text-ink/55">
            <span className="text-ink tabular-nums">{players.toLocaleString()}</span> people played
          </p>
        )}
      </header>

      {stats.length === 0 ? (
        <p className="mt-10 text-ink/60">Nobody played this round.</p>
      ) : (
        <>
          <YourVerdict round={round} counts={counts} />

          {landslide && (
            <section className="ms-band-in bleed gutter mt-10 bg-ink text-paper py-8">
              <p className="meta !text-paper/50">The landslide</p>
              <p className="mega text-[7.5rem] mt-3">{landslide.byCount[0].pct}%</p>
              <p className="display text-[1.75rem] leading-[1.08] mt-2 text-balance">
                {whoPhrase(landslide.q, landslide.byCount[0].answer)}.
              </p>
              <p className="mt-4 text-[13px] text-paper/45">{landslide.q.prompt}</p>
            </section>
          )}

          <section className="mt-8 grid grid-cols-2 divide-x hairline border-y hairline">
            {closest && (
              <div className="py-5 pr-4">
                <p className="meta">Closest call</p>
                <p className="mega text-[3.2rem] mt-2">
                  {closest.byCount[0].pct}–{closest.byCount[1].pct}
                </p>
                <p className="mt-2 text-[13px] text-ink/60 leading-snug">
                  {closest.byCount[0].label} vs. {closest.byCount[1].label}
                </p>
              </div>
            )}
            {rarest && (
              <div className="py-5 pl-4">
                <p className="meta">Rarest answer</p>
                <p className="mega text-[3.2rem] mt-2">{rarest.r.pct}%</p>
                <p className="mt-2 text-[13px] text-ink/60 leading-snug">{whoPhrase(rarest.s.q, rarest.r.answer)}</p>
              </div>
            )}
          </section>

          <h2 className="meta mt-12 !text-ink">Every question</h2>
          <div className="mt-2">
            {stats.map((s) => {
              const topN = s.byCount[0].n;
              const shown = s.q.kind === "slider" ? s.rows : s.byCount;
              return (
                <section key={s.q.id} className="border-t hairline py-6">
                  <h3 className="text-[17px] leading-snug">{s.q.prompt}</h3>
                  {s.q.kind === "slider" ? (
                    <Histogram rows={s.rows} topN={topN} />
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {shown.map((row) => {
                        const isTop = row.n === topN;
                        return (
                          <li key={row.answer}>
                            <div className="flex justify-between text-[15px]">
                              <span className={isTop ? "text-ink" : "text-ink/55"}>{row.label}</span>
                              <span className={`tabular-nums ${isTop ? "text-ink" : "text-ink/60"}`}>{row.pct}%</span>
                            </div>
                            <div className="mt-1.5 h-[10px] bg-ink/[0.06]">
                              <div className={`h-full ${isTop ? "bg-ink" : "bg-ink/25"}`} style={{ width: `${Math.max(1.5, row.pct)}%` }} />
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

      <div className="action-bar mt-4">
        <BandButton href="/">
            <span className="when-not-done">Play today’s five</span>
            <span className="when-done">See today’s result</span>
          </BandButton>
      </div>
    </Page>
  );
}
