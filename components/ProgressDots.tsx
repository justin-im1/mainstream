import Link from "next/link";
import { ViewTransition } from "react";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

/** Top bar: close (home) + a five-segment progress bar that fills as you go. */
export default function ProgressDots({ current, done = false }: { current: number; done?: boolean }) {
  return (
    <ViewTransition name="progress">
    <div className="flex items-center h-10 gap-3 pr-11">
      <Link
        href="/"
        aria-label="Back to home"
        className="h-10 w-10 -ml-2.5 shrink-0 grid place-items-center rounded-full text-ink/45 hover:text-ink"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </Link>
      <div className="flex-1 flex gap-1" aria-label={`Question ${current} of ${QUESTIONS_PER_ROUND}`}>
        {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => {
          const n = i + 1;
          const filled = n < current || (done && n === current);
          const now = n === current && !done;
          return (
            <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-[1px] bg-ink/10">
              <span
                className={`absolute inset-0 origin-left ${now ? "bg-accent ms-grow" : "bg-ink"}`}
                style={{ transform: filled || now ? "scaleX(1)" : "scaleX(0)" }}
              />
            </span>
          );
        })}
      </div>
    </div>
    </ViewTransition>
  );
}
