"use client";

import { useEffect, useRef } from "react";
import Ball from "./Ball";
import RippleButton from "./RippleButton";

const STEPS = [
  {
    mood: "idle" as const,
    title: "Play 5 holes",
    body: "Each hole is a quick question about your day, your habits, your takes. Tap-only.",
  },
  {
    mood: "happy" as const,
    title: "See where your ball lands",
    body: "Most common answer? Fairway ⛳. Fewer people? Rough 🌾, sand 🏖️, or water 🌊.",
  },
  {
    mood: "cool" as const,
    title: "Get your title",
    body: "Par for the Course or Hole in One? New round every midnight.",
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
        <p className="hand text-xl text-coral -rotate-1 mt-1">no right answers. just you vs. everyone.</p>
        <ol className="mt-5 space-y-4">
          {STEPS.map((s, i) => (
            <li key={i} className="flex gap-4 items-center">
              <div className="shrink-0 grid place-items-center h-16 w-16 rounded-2xl bg-ink/[0.06]">
                <Ball mood={s.mood} size={38} />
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
