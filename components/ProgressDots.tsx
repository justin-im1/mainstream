import { ViewTransition } from "react";
import { QUESTIONS_PER_ROUND } from "@/lib/questions";

/** Top bar: a five-segment progress bar that fills as you go. No way out: once you start, you finish. */
export default function ProgressDots({ current, done = false }: { current: number; done?: boolean }) {
  return (
    <ViewTransition name="progress">
    <div className="flex items-center h-10 pr-11">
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
