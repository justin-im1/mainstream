import Link from "next/link";
import { connection } from "next/server";
import { getRound, answerLabel, validAnswers, type Question } from "@/lib/questions";
import { lastFinishedRound } from "@/lib/schedule";
import { getCounts, getPlayerCount } from "@/lib/db";
import { totalOf, type Counts } from "@/lib/scoring";

function rows(q: Question, counts: Counts) {
  const total = totalOf(counts);
  const all = validAnswers(q)
    .map((a) => ({ answer: a, label: answerLabel(q, a), n: counts[a] ?? 0 }))
    .filter((r) => q.kind !== "slider" || r.n > 0)
    .map((r) => ({ ...r, pct: total ? Math.round((r.n / total) * 100) : 0 }));
  return { total, rows: q.kind === "slider" ? all : [...all].sort((a, b) => b.n - a.n) };
}

export default async function YesterdayPage() {
  await connection();
  const round = lastFinishedRound();

  if (round === null) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="text-6xl ms-bob">🌊</div>
        <h1 className="mt-4 text-3xl font-black">No results yet</h1>
        <p className="mt-2 font-semibold text-foam/80 text-balance">
          Today&apos;s answers become the first results at midnight. Play now so your drop counts!
        </p>
        <Link href="/" className="mt-8 rounded-full bg-coral px-8 py-4 text-xl font-black">
          Play today&apos;s round
        </Link>
      </div>
    );
  }

  const qs = getRound(round)!;
  const ids = qs.map((q) => q.id);
  const [counts, players] = await Promise.all([getCounts(ids), getPlayerCount(ids)]);

  return (
    <div className="flex-1 flex flex-col">
      <Link href="/" className="font-bold text-foam/80">← Home</Link>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-foam/70">Final results</p>
      <h1 className="text-4xl font-black">Round #{round}</h1>
      {players > 0 && (
        <p className="mt-1 font-semibold text-foam/80">{players.toLocaleString()} people played</p>
      )}

      <div className="mt-6 space-y-5">
        {qs.map((q) => {
          const r = rows(q, counts[q.id] ?? {});
          const top = [...r.rows].sort((a, b) => b.n - a.n)[0];
          return (
            <section key={q.id} className="rounded-3xl bg-white/10 p-5">
              <h2 className="font-bold text-foam/80">{q.prompt}</h2>
              {r.total > 0 && top ? (
                <p className="mt-1 text-2xl font-black text-balance">
                  {top.pct}% said <span className="text-coral-soft">{top.label}</span>
                </p>
              ) : (
                <p className="mt-1 font-bold text-foam/60">No answers yet.</p>
              )}
              <ul className="mt-3 space-y-1.5">
                {r.rows.map((row) => (
                  <li key={row.answer} className="relative overflow-hidden rounded-xl bg-white/10 px-3 py-1.5 flex justify-between text-sm font-bold">
                    <span className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${row.pct}%` }} />
                    <span className="relative">{row.label}</span>
                    <span className="relative tabular-nums">{row.pct}%</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <Link href="/" className="mt-8 rounded-full bg-coral py-4 text-center text-xl font-black">
        Play today&apos;s round 🌊
      </Link>
    </div>
  );
}
