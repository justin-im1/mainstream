"use client";

import { useState } from "react";
import HowToPlay from "./HowToPlay";

/** The small "?" in the top bar that opens How it works. */
export default function HowToButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="How it works"
        aria-expanded={open}
        aria-haspopup="dialog"
        // sits beside the sound toggle, same size, weight and colour, so the two read as one pair
        className="absolute top-[max(0.85rem,env(safe-area-inset-top))] right-[3.5rem] z-50 h-10 w-10 rounded-full grid place-items-center text-ink/60 hover:text-ink active:scale-90 transition"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M8.5 8.6a3.6 3.6 0 0 1 7 1.1c0 2.4-3.5 2.9-3.5 5" />
          <circle cx="12" cy="19" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <HowToPlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
