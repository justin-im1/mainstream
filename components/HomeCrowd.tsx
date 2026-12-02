import Dot, { type Mood } from "./Dot";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Round so server and browser render identical coordinates (trig can differ in the last digit). */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** A quiet crowd of dots with yours standing a little apart. Pure SVG + CSS. */
export default function HomeCrowd({ mood = "idle", note = false }: { mood?: Mood; note?: boolean }) {
  const dots = Array.from({ length: 120 }, (_, i) => {
    const k = i + 0.5;
    const r = 7.2 * Math.sqrt(k);
    return {
      x: r2(120 + r * Math.cos(k * GOLDEN) * 1.25),
      y: r2(78 + r * Math.sin(k * GOLDEN) * 0.72),
      d: ((i * 37) % 23) / 10,
    };
  });
  return (
    <div className="relative mx-auto h-44 w-full max-w-[22rem]">
      <svg viewBox="0 0 240 156" className="absolute inset-0 h-full w-full" aria-hidden>
        {dots.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="2.6"
            fill="#16140f"
            fillOpacity={r2(0.12 + ((i * 13) % 10) / 14)}
            style={{ animation: `ms-drift ${4 + (i % 5)}s ease-in-out ${p.d}s infinite` }}
          />
        ))}
      </svg>
      <div className="absolute right-[6%] top-[8%] ms-bob">
        <Dot mood={mood} size={58} label="Your dot" />
      </div>
      {note && (
        <span className="hand absolute right-[0%] -top-5 rotate-[6deg] text-lg text-accent">
          that&apos;s you
          <svg viewBox="0 0 40 30" className="absolute -left-5 top-4 w-6" aria-hidden>
            <path d="M30 4 C 26 12, 22 18, 14 24 M14 24 l1 -8 M14 24 l8 -2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </div>
  );
}
