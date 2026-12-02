import { QUESTIONS_PER_ROUND } from "@/lib/questions";

export default function ProgressDots({ round, current }: { round: number; current: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-foam/70">Round #{round}</span>
      <div className="flex gap-1.5" aria-label={`Question ${current} of ${QUESTIONS_PER_ROUND}`}>
        {Array.from({ length: QUESTIONS_PER_ROUND }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 rounded-full transition-all ${
              i + 1 === current ? "w-7 bg-coral" : i + 1 < current ? "w-2.5 bg-white" : "w-2.5 bg-white/25"
            }`}
          />
        ))}
      </div>
      <span className="w-14" />
    </div>
  );
}
