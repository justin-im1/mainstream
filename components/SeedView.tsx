"use client";

import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import { castVote } from "@/lib/client-store";
import { answerLabel, type Question } from "@/lib/questions";

const SEED_DONE_KEY = "ms:seed-done";

function SeedQuestion({
  q,
  seedKey,
  done,
  onDone,
}: {
  q: Question;
  seedKey: string;
  done?: string;
  onDone: (id: string, answer: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [slider, setSlider] = useState(q.kind === "slider" ? Math.round((q.min + q.max) / 2) : 0);

  async function vote(answer: string) {
    setBusy(true);
    setErr(null);
    try {
      const res = await castVote(q.id, answer, seedKey);
      onDone(q.id, res.answer);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`rounded-3xl p-4 ${done ? "bg-white/5" : "bg-white/10"}`}>
      <p className="font-extrabold">{q.prompt}</p>
      {done ? (
        <p className="mt-2 font-bold text-coral-soft">✓ {answerLabel(q, done)}</p>
      ) : q.kind === "slider" ? (
        <div className="mt-3 flex items-center gap-3">
          <input
            type="range"
            min={q.min}
            max={q.max}
            value={slider}
            onChange={(e) => setSlider(Number(e.target.value))}
            className="flex-1 accent-coral"
            aria-label={q.prompt}
          />
          <span className="w-16 text-right font-black tabular-nums">{answerLabel(q, String(slider))}</span>
          <RippleButton
            disabled={busy}
            onClick={() => vote(String(slider))}
            className="rounded-full bg-coral px-4 py-2 font-black"
          >
            OK
          </RippleButton>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {q.options.map((o) => (
            <RippleButton
              key={o}
              disabled={busy}
              onClick={() => vote(o)}
              className="rounded-full border-2 border-white/25 bg-white/10 px-4 py-2 font-bold"
            >
              {o}
            </RippleButton>
          ))}
        </div>
      )}
      {err && <p className="mt-2 text-sm font-bold text-coral-soft">{err}</p>}
    </div>
  );
}

export default function SeedView({ seedKey, rounds }: { seedKey: string; rounds: Question[][] }) {
  const [done, setDone] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
      setDone(JSON.parse(localStorage.getItem(SEED_DONE_KEY) || "{}"));
    } catch {
      /* ignore */
    }
  }, []);

  function markDone(id: string, answer: string) {
    setDone((d) => {
      const next = { ...d, [id]: answer };
      localStorage.setItem(SEED_DONE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const total = rounds.flat().length;
  const count = Object.keys(done).length;

  return (
    <div className="flex-1 flex flex-col">
      <h1 className="mt-4 text-3xl font-black">Early access 🌊</h1>
      <p className="mt-1 font-semibold text-foam/80">
        Thanks for helping launch Mainstream! Answer honestly. Your answers become the starting numbers everyone
        else plays against. Please keep the questions secret.
      </p>
      <p className="mt-3 font-black">
        {count} / {total} answered
      </p>

      {rounds.map((qs, i) => (
        <section key={i} className="mt-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-foam/70">Round #{i + 1}</h2>
          <div className="space-y-3">
            {qs.map((q) => (
              <SeedQuestion key={q.id} q={q} seedKey={seedKey} done={done[q.id]} onDone={markDone} />
            ))}
          </div>
        </section>
      ))}

      {count === total && (
        <p className="mt-8 rounded-3xl bg-coral/30 p-5 text-center text-xl font-black">
          All done. Thank you! 💧 Come back on launch day to play for real.
        </p>
      )}
    </div>
  );
}
