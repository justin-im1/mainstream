import Link from "next/link";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

/** Top bar: close (home) + 5 little flags, one per hole. */
export default function ProgressDots({ current, done = false }: { round?: number; current: number; done?: boolean }) {
  return (
    <div className="flex items-center h-10 pr-12">
      <Link
        href="/"
        aria-label="Back to home"
        className="h-10 w-10 -ml-2 grid place-items-center rounded-full text-foam/70 hover:text-foam"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </Link>
      <div className="flex-1 flex justify-center items-end gap-2.5" aria-label={`Hole ${current} of ${QUESTIONS_PER_ROUND}`}>
        {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => {
          const n = i + 1;
          const isPast = n < current || (done && n === current);
          const isNow = n === current && !done;
          const flag = isNow ? "#e8463a" : isPast ? "#f7f1e3" : "transparent";
          return (
            <svg
              key={i}
              viewBox="0 0 14 20"
              className={`transition-all duration-500 ${isNow ? "h-7 w-5" : "h-5 w-3.5"}`}
              aria-hidden
            >
              <line x1="2" y1="1.5" x2="2" y2="19" stroke="#f7f1e3" strokeOpacity={isNow || isPast ? 1 : 0.4} strokeWidth="1.6" strokeLinecap="round" />
              <path
                d="M2 1.5 L12.5 5 L2 8.5 Z"
                fill={flag}
                stroke={isNow || isPast ? "none" : "#f7f1e3"}
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeLinejoin="round"
                className={isNow ? "ms-flag" : undefined}
              />
            </svg>
          );
        })}
      </div>
    </div>
  );
}
