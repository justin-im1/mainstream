"use client";

import { useEffect, useRef } from "react";
import Droplet from "./Droplet";
import RippleButton from "./RippleButton";

const STEPS = [
  {
    mood: "idle" as const,
    title: "Answer 5 quick questions",
    body: "Tap-only. Takes about a minute.",
  },
  {
    mood: "ok" as const,
    title: "Guess what everyone else said",
    body: "You score a point for every % of players who picked the same answer as you.",
  },
  {
    mood: "happy" as const,
    title: "Land in the main stream",
    body: "Match the #1 answer for a +10 bonus. A new river flows every midnight.",
  },
];

export default function HowToPlay({
  open,
  onClose,
  cta = "Got it",
}: {
  open: boolean;
  onClose: () => void;
  cta?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-ink/70 backdrop:backdrop-blur-[2px] open:flex justify-center"
      aria-labelledby="howto-title"
    >
      <div className="ms-rise w-full max-w-md rounded-t-[2rem] bg-foam text-ink text-left px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/15" />
        <h2 id="howto-title" className="display text-4xl">How to play</h2>
        <p className="hand text-xl text-coral -rotate-1 mt-1">it&apos;s not about being right. it&apos;s about being normal.</p>
        <ol className="mt-5 space-y-4">
          {STEPS.map((s, i) => (
            <li key={i} className="flex gap-4 items-center">
              <div className="shrink-0 grid place-items-center h-16 w-16 rounded-2xl bg-ink/[0.06]">
                <Droplet mood={s.mood} size={38} />
              </div>
              <div>
                <p className="font-extrabold text-lg leading-tight">{s.title}</p>
                <p className="text-ink/70 font-medium leading-snug">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <RippleButton onClick={onClose} className="btn btn-coral mt-7 w-full py-4 text-xl">
          {cta}
        </RippleButton>
      </div>
    </dialog>
  );
}
