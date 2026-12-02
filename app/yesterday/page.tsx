import Link from "next/link";
import { connection } from "next/server";
import Droplet from "@/components/Droplet";
import { getRound, answerLabel, validAnswers, type Question } from "@/lib/questions";
import { lastFinishedRound } from "@/lib/schedule";
import { getCounts, getPlayerCount } from "@/lib/db";
import { totalOf, type Counts } from "@/lib/scoring";

type Row = { answer: string; label: string; n: number; pct: number };
type Stat = { q: Question; total: number; rows: Row[]; byCount: Row[] };

function stat(q: Question, counts: Counts): Stat {
  const total = totalOf(counts);
  const rows = validAnswers(q)
    .map((a) => ({ answer: a, label: answerLabel(q, a), n: counts[a] ?? 0 }))
    .filter((r) => q.kind !== "slider" || r.n > 0)
    .map((r) => ({ ...r, pct: total ? Math.round((r.n / total) * 100) : 0 }));
  return { q, total, rows, byCount: [...rows].sort((a, b) => b.n - a.n) };
}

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
                className={`relative w-full rounded-t-md ${isTop ? "bg-sun" : "bg-foam/55"}`}
                style={{ height: `${Math.max(3, (r.pct / max) * 100)}%` }}
                title={`${r.label}: ${r.pct}%`}
              >
                {isTop && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-extrabold text-sun tabular-nums">
                    {r.pct}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 mt-1.5 border-t-2 border-foam/20 pt-1.5">
        {rows.map((r) => (
          <span key={r.answer} className={`flex-1 text-center text-[11px] font-bold tabular-nums ${r.n === topN ? "text-sun" : "text-foam/60"}`}>
            {r.answer}
          </span>
        ))}
      </div>
    </div>
  );
}

function BackBar() {
  return (
    <div className="flex items-center h-10 pr-12">
      <Link href="/" aria-label="Back to home" className="h-10 w-10 -ml-2 grid place-items-center rounded-full text-foam/70 hover:text-foam">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
      <p className="flex-1 text-center eyebrow text-foam/60">Yesterday</p>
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
            <Droplet mood="idle" size={92} />
          </div>
          <h1 className="display mt-6 text-5xl">No results yet</h1>
          <p className="mt-3 font-semibold text-foam/75 text-balance max-w-xs">
            Today&apos;s answers become the first results at midnight. Play now so your drop counts.
          </p>
          <Link href="/" className="btn btn-coral mt-8 px-10 py-4 text-xl">
            Play today&apos;s round
          </Link>
        </div>
      </div>
    );
  }

  const qs = getRound(round)!;
  const ids = qs.map((q) => q.id);
  const [counts, players] = await Promise.all([getCounts(ids), getPlayerCount(ids)]);
  const stats = qs.map((q) => stat(q, counts[q.id] ?? {})).filter((s) => s.total > 0);

  const landslide = [...stats].sort((a, b) => b.byCount[0].pct - a.byCount[0].pct)[0];
  const choices = stats.filter((s) => s.q.kind !== "slider" && s.byCount.length > 1);
  const closest = [...choices]
    .filter((s) => s !== landslide)
    .sort((a, b) => a.byCount[0].pct - a.byCount[1].pct - (b.byCount[0].pct - b.byCount[1].pct))[0];
  const rarest = choices
    .flatMap((s) => s.rows.filter((r) => r.n > 0).map((r) => ({ s, r })))
    .sort((a, b) => a.r.pct - b.r.pct)[0];

  return (
    <div className="flex-1 flex flex-col">
      <BackBar />

      <header className="mt-3">
        <p className="hand text-xl text-coral-soft -rotate-2">yesterday in the river…</p>
        <h1 className="display text-[3.4rem] mt-1">Round {round} results</h1>
        {players > 0 && (
          <p className="mt-2 font-semibold text-foam/75">
            <b className="text-foam tabular-nums">{players.toLocaleString()}</b> people played
          </p>
        )}
      </header>

      {stats.length === 0 ? (
        <p className="mt-10 text-center font-bold text-foam/70">Nobody played this round. The river ran dry.</p>
      ) : (
        <>
          {/* Hero stat */}
          {landslide && (
            <section className="ms-pop mt-6 rounded-[1.75rem] bg-foam text-ink sticker p-5" style={{ ["--r" as string]: "-1.5deg" }}>
              <p className="eyebrow text-ink/50">Landslide</p>
              <p className="display text-[5.5rem] text-coral leading-none mt-1">{landslide.byCount[0].pct}%</p>
              <p className="display text-[1.9rem] mt-1 text-balance">said &ldquo;{landslide.byCount[0].label}&rdquo;</p>
              <p className="mt-2 font-semibold text-ink/60">
                {landslide.q.emoji} {landslide.q.prompt}
              </p>
            </section>
          )}

          {/* Superlatives */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {closest && (
              <div className="rounded-[1.4rem] bg-ink/45 ring-1 ring-foam/15 p-4">
                <p className="eyebrow text-sun">Closest fight</p>
                <p className="display text-3xl mt-2">
                  {closest.byCount[0].pct}–{closest.byCount[1].pct}
                </p>
                <p className="mt-1 text-sm font-semibold text-foam/75 leading-snug">
                  {closest.byCount[0].label} vs {closest.byCount[1].label}
                </p>
              </div>
            )}
            {rarest && (
              <div className="rounded-[1.4rem] bg-ink/45 ring-1 ring-foam/15 p-4">
                <p className="eyebrow text-coral-soft">Rarest</p>
                <p className="display text-3xl mt-2">{rarest.r.pct}%</p>
                <p className="mt-1 text-sm font-semibold text-foam/75 leading-snug">
                  said &ldquo;{rarest.r.label}&rdquo; 💀
                </p>
              </div>
            )}
          </div>

          {/* Every question */}
          <h2 className="display text-3xl mt-9">Every question</h2>
          <div className="mt-3 space-y-4">
            {stats.map((s) => {
              const topN = s.byCount[0].n;
              const shown = s.q.kind === "slider" ? s.rows : s.byCount;
              return (
                <section key={s.q.id} className="rounded-[1.5rem] bg-ink/45 ring-1 ring-foam/10 p-5">
                  <div className="flex gap-3 items-start">
                    <span className="text-2xl leading-none" aria-hidden>{s.q.emoji}</span>
                    <h3 className="font-extrabold text-lg leading-tight">{s.q.prompt}</h3>
                  </div>
                  {s.q.kind === "slider" ? (
                    <Histogram rows={s.rows} topN={topN} />
                  ) : (
                  <ul className="mt-4 space-y-2">
                    {shown.map((row) => {
                      const isTop = row.n === topN;
                      return (
                        <li key={row.answer}>
                          <div className="flex justify-between text-sm font-bold">
                            <span className={isTop ? "text-foam" : "text-foam/70"}>{row.label}</span>
                            <span className={`tabular-nums ${isTop ? "text-sun" : "text-foam/70"}`}>{row.pct}%</span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-ink/50 overflow-hidden">
                            <div className={`h-full rounded-full ${isTop ? "bg-sun" : "bg-foam/60"}`} style={{ width: `${Math.max(1.5, row.pct)}%` }} />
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

      <Link href="/" className="btn btn-coral mt-9 py-4 text-xl">
        Play today&apos;s round
      </Link>
    </div>
  );
}
