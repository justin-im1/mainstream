import Link from "next/link";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

const DROP = "M6 0.8 C6 0.8 1 7 1 10.2 A5 5 0 0 0 11 10.2 C11 7 6 0.8 6 0.8 Z";

/** Top bar: close (home) + 5 little drops showing progress. */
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
      <div className="flex-1 flex justify-center gap-2" aria-label={`Question ${current} of ${QUESTIONS_PER_ROUND}`}>
        {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => {
          const n = i + 1;
          const isPast = n < current || (done && n === current);
          const isNow = n === current && !done;
          return (
            <svg
              key={i}
              viewBox="0 0 12 16"
              className={`transition-all duration-500 ${isNow ? "h-6 w-[18px]" : "h-[18px] w-[13px] mt-1.5"}`}
              aria-hidden
            >
              <path
                d={DROP}
                fill={isNow ? "#ff5d4a" : isPast ? "#f5efe0" : "transparent"}
                stroke={isNow || isPast ? "#081536" : "#f5efe0"}
                strokeOpacity={isNow || isPast ? 1 : 0.35}
                strokeWidth={1.4}
              />
            </svg>
          );
        })}
      </div>
    </div>
  );
}
