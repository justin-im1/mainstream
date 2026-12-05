"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  "Answer 5 questions honestly.",
  "Watch the crowd split.",
  "Get your role for the day.",
  "New questions every day.",
];

export default function HowToPlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const openedAt = useRef(0);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // slide the sheet away, then actually close
  function requestClose() {
    if (closing) return;
    // the second tap of a double-tap on "?" shouldn't instantly close what the first one opened
    if (performance.now() - openedAt.current < 350) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 280);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      openedAt.current = performance.now();
    }
    if (!open && d.open) d.close();
  }, [open]);

  // Leaving the page (even one kept alive in the background) must take the sheet with it,
  // or an invisible modal would sit over the next screen and swallow every tap.
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (d?.open) {
        d.close();
        onCloseRef.current();
      }
    };
  }, []);

  // drops down from the top, right under the "?" you tapped; tap anywhere (or the ✕ in the same spot) to close
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClick={() => requestClose()}
      className="howto m-0 mb-auto w-full max-w-none bg-transparent p-0 open:flex justify-center"
      aria-labelledby="howto-title"
      data-closing={closing ? "" : undefined}
    >
      <div
        className={`${closing ? "ms-drop-out" : "ms-drop-in"} w-full max-w-md bg-paper text-ink shadow-[0_24px_60px_-24px_rgba(12,14,24,0.45)] px-6 pt-[max(0.85rem,env(safe-area-inset-top))] pb-7 cursor-pointer`}
      >
        <div className="flex h-10 items-center justify-between">
          <h2 id="howto-title" className="meta">
            How it works
          </h2>
          <button aria-label="Close" className="h-10 w-10 -mr-2.5 grid place-items-center rounded-full text-ink/60 hover:text-ink">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ol className="mt-3">
          {STEPS.map((s, i) => (
            <li key={i} className="ms-step flex items-baseline gap-4 border-t hairline py-3.5" style={{ animationDelay: `${120 + i * 50}ms` }}>
              <span className="mega text-[1.7rem] leading-none text-accent w-5">{i + 1}</span>
              <span className="text-[18px] leading-snug">{s}</span>
            </li>
          ))}
        </ol>
        <p className="ms-step mt-4 text-[13px]" style={{ animationDelay: `${120 + STEPS.length * 50}ms` }}>
          <Link href="/privacy" className="link">
            Privacy
          </Link>
        </p>
      </div>
    </dialog>
  );
}
