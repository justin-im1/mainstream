"use client";

import { useEffect, useRef } from "react";
import MiniCrowd from "./MiniCrowd";
import RippleButton from "./RippleButton";

const STEPS = [
  {
    result: { pct: 60, isTop: true },
    title: "Answer 5 quick questions",
    body: "About your day, your habits, your takes. Tap-only. No right answers.",
  },
  {
    result: { pct: 18, isTop: false },
    title: "Watch where you land",
    body: "Everyone's answers pour in as dots. Yours is the orange one.",
  },
  {
    result: { pct: 4, isTop: false },
    title: "Get your role",
    body: "With the crowd every time? NPC. Never? Final Boss. New questions every midnight.",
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
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-ink/40 backdrop:backdrop-blur-[3px] open:flex justify-center"
      aria-labelledby="howto-title"
    >
      <div className="ms-rise w-full max-w-md rounded-t-[2rem] bg-card text-ink text-left px-7 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-ink/15" />
        <h2 id="howto-title" className="display text-[2.6rem]">
          How it <span className="italic">works</span>
        </h2>
        <ol className="mt-6 space-y-5">
          {STEPS.map((s, i) => (
            <li key={i} className="flex gap-4 items-center">
              <div className="shrink-0 grid place-items-center h-14 w-14">
                <MiniCrowd result={s.result} size={50} />
              </div>
              <div>
                <p className="font-semibold text-[17px] leading-tight">{s.title}</p>
                <p className="text-ink/60 leading-snug mt-0.5">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <RippleButton onClick={onClose} className="btn btn-ink mt-8 w-full py-4 text-lg">
          {cta}
        </RippleButton>
      </div>
    </dialog>
  );
}
