import Link from "next/link";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

/** Top bar: close (home) + one dot per question. */
export default function ProgressDots({ current, done = false }: { current: number; done?: boolean }) {
  return (
    <div className="flex items-center h-10 pr-12">
      <Link
        href="/"
        aria-label="Back to home"
        className="h-10 w-10 -ml-2.5 grid place-items-center rounded-full text-ink/50 hover:text-ink"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </Link>
      <div className="flex-1 flex justify-center items-center gap-2" aria-label={`Question ${current} of ${QUESTIONS_PER_ROUND}`}>
        {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => {
          const n = i + 1;
          const isPast = n < current || (done && n === current);
          const isNow = n === current && !done;
          return (
            <span
              key={i}
              className={`rounded-full transition-all duration-500 ${
                isNow ? "h-3 w-3 bg-accent" : isPast ? "h-2 w-2 bg-ink" : "h-2 w-2 ring-[1.5px] ring-inset ring-ink/25"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
