"use client";

import { useEffect, useState } from "react";
import RippleButton from "./RippleButton";
import { castVote } from "@/lib/client-store";
import { APP_NAME } from "@/lib/brand";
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
    <div className={`card !rounded-[1.25rem] p-4 ${done ? "opacity-60" : ""}`}>
      <p className="font-semibold">
        <span aria-hidden>{q.emoji}</span> {q.prompt}
      </p>
      {done ? (
        <p className="hand mt-1 text-lg text-accent">✓ {answerLabel(q, done)}</p>
      ) : q.kind === "slider" ? (
        <div className="mt-3 flex items-center gap-3">
          <input
            type="range"
            min={q.min}
            max={q.max}
            value={slider}
            onChange={(e) => setSlider(Number(e.target.value))}
            className="ms-range flex-1"
            style={{ ["--fill" as string]: `${((slider - q.min) / (q.max - q.min)) * 100}%` }}
            aria-label={q.prompt}
          />
          <span className="w-20 text-right font-semibold tabular-nums">{answerLabel(q, String(slider))}</span>
          <RippleButton
            disabled={busy}
            onClick={() => vote(String(slider))}
            className="btn btn-ink px-4 py-2"
          >
            OK
          </RippleButton>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {q.options.map((o) => (
            <RippleButton
              key={o}
              disabled={busy}
              onClick={() => vote(o)}
              className="option btn !rounded-full px-4 py-2 text-[15px]"
            >
              {o}
            </RippleButton>
          ))}
        </div>
      )}
      {err && <p className="mt-2 text-sm font-semibold text-accent">{err}</p>}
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
      <h1 className="display mt-6 text-[3.2rem]">Early <span className="italic">access</span></h1>
      <p className="hand text-xl text-accent -rotate-1">you&apos;re one of the first dots in the crowd</p>
      <p className="mt-3 text-ink/65">
        Thanks for helping launch {APP_NAME}! Answer honestly. Your answers become the starting numbers everyone
        else plays against. Please keep the questions secret.
      </p>
      <p className="mt-4 inline-block rounded-full bg-ink text-paper px-3 py-1 text-sm font-semibold tabular-nums">
        {count} / {total} answered
      </p>

      {rounds.map((qs, i) => (
        <section key={i} className="mt-6">
          <h2 className="mb-3 eyebrow text-ink/45">Round #{i + 1}</h2>
          <div className="space-y-3">
            {qs.map((q) => (
              <SeedQuestion key={q.id} q={q} seedKey={seedKey} done={done[q.id]} onDone={markDone} />
            ))}
          </div>
        </section>
      ))}

      {count === total && (
        <p className="mt-8 rounded-[1.5rem] bg-ink text-paper p-6 text-center display text-[1.8rem]">
          All done. Thank you! Come back on launch day to play for real.
        </p>
      )}
    </div>
  );
}
