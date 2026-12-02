"use client";

import { useEffect, useRef, useState } from "react";
import RippleButton from "./RippleButton";

const STEPS = [
  "Answer five quick questions about your day. No right answers.",
  "See how everyone answered. Orange is you, ink is everyone else.",
  "Find out who you are: NPC, Main Character, or somewhere in between.",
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
  const [closing, setClosing] = useState(false);

  // slide the sheet away, then actually close
  function requestClose() {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 190);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) requestClose();
      }}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-ink/30 backdrop:backdrop-blur-[2px] open:flex justify-center"
      aria-labelledby="howto-title"
    >
      <div className={`${closing ? "ms-sheet-out" : "ms-rise"} w-full max-w-md rounded-t-[1.75rem] bg-paper text-ink text-left px-7 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]`}>
        <h2 id="howto-title" className="display text-[2.4rem]">
          How it works
        </h2>
        <ol className="mt-5">
          {STEPS.map((s, i) => (
            <li key={i} className="flex gap-5 border-t hairline py-4">
              <span className="mega text-[1.9rem] text-ink/30 w-5">{i + 1}</span>
              <span className="text-[17px] leading-snug">{s}</span>
            </li>
          ))}
        </ol>
        <RippleButton onClick={requestClose} className="btn btn-ink mt-4 w-full py-[1.1rem] text-[17px]">
          {cta}
        </RippleButton>
      </div>
    </dialog>
  );
}
