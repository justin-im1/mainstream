"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

/** How high the water sits for each screen (fraction of viewport height). It rises as you play. */
function levelFor(path: string): number {
  if (path === "/") return 0.16;
  const m = path.match(/^\/play\/(\d)(\/reveal)?/);
  if (m) return 0.14 + Number(m[1]) * 0.06 + (m[2] ? 0.03 : 0);
  if (path === "/results" || path === "/share") return 0.4;
  return 0.1;
}

// Two identical wave periods across 800 units, so sliding by -50% loops seamlessly.
const crest = (amp: number) =>
  `M0 20 Q100 ${20 - amp} 200 20 T400 20 T600 20 T800 20`;
const fillPath = (amp: number) => `${crest(amp)} V40 H0 Z`;

const LAYERS = [
  { amp: 14, color: "#0b6c95", opacity: 0.6, dur: "13s", top: 0 },
  { amp: 11, color: "#0d8a9e", opacity: 0.55, dur: "9s", top: 10 },
  { amp: 8, color: "#11a3a0", opacity: 0.6, dur: "6s", top: 22 },
];

function WaterAtPath() {
  return <WaterView level={levelFor(usePathname())} />;
}

/** Water that rises as you play. Reads the URL, so it sits in its own Suspense boundary. */
export default function Water() {
  return (
    <Suspense fallback={<WaterView level={0.14} />}>
      <WaterAtPath />
    </Suspense>
  );
}

function WaterView({ level }: { level: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 transition-[height] duration-[1400ms] ease-[cubic-bezier(.3,.8,.3,1)]"
      style={{ height: `calc(${level * 100}dvh + 24px)` }}
    >
      {LAYERS.map((l, i) => (
        <div key={i} className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden" style={{ top: l.top }}>
          <svg
            viewBox="0 0 800 40"
            preserveAspectRatio="none"
            className="block h-6 w-[200%] shrink-0"
            style={{ animation: `ms-wave-x ${l.dur} linear infinite` }}
          >
            <path d={fillPath(l.amp)} fill={l.color} fillOpacity={l.opacity} />
            <path
              d={crest(l.amp)}
              fill="none"
              stroke="#f5efe0"
              strokeOpacity={i === 2 ? 0.45 : 0.18}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="flex-1 -mt-px" style={{ background: l.color, opacity: l.opacity }} />
        </div>
      ))}
    </div>
  );
}
