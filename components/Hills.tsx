"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

/** How much of the screen the rolling course takes up. It creeps up as you play the round. */
function levelFor(path: string): number {
  if (path === "/") return 0.15;
  const m = path.match(/^\/play\/(\d)(\/reveal)?/);
  if (m) return 0.1 + Number(m[1]) * 0.04 + (m[2] ? 0.02 : 0);
  if (path === "/results" || path === "/share") return 0.3;
  return 0.09;
}

const LAYERS = [
  { d: "M0 30 C 120 6, 260 6, 400 22 S 680 40, 800 16 V60 H0 Z", color: "#1e6a43", top: 0 },
  { d: "M0 26 C 160 40, 300 4, 460 18 S 700 34, 800 24 V60 H0 Z", color: "#2a7d4e", top: 14 },
  { d: "M0 22 C 140 8, 300 30, 440 20 S 700 6, 800 22 V60 H0 Z", color: "#36925a", top: 30 },
];

function HillsAtPath() {
  const path = usePathname();
  return <HillsView level={levelFor(path)} flag={path === "/"} />;
}

/** Rolling fairway hills at the bottom of every screen, with a flag on the far hill. */
export default function Hills() {
  return (
    <Suspense fallback={<HillsView level={0.12} />}>
      <HillsAtPath />
    </Suspense>
  );
}

function HillsView({ level, flag = false }: { level: number; flag?: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 transition-[height] duration-[1400ms] ease-[cubic-bezier(.3,.8,.3,1)]"
      style={{ height: `calc(${level * 100}dvh + 40px)` }}
    >
      {LAYERS.map((l, i) => (
        <div key={i} className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: l.top }}>
          <svg viewBox="0 0 800 60" preserveAspectRatio="none" className="block h-10 w-full shrink-0 overflow-visible">
            <path d={l.d} fill={l.color} />
            {i === 0 && flag && (
              <g transform="translate(640 0)">
                <line x1="0" y1="20" x2="0" y2="-14" stroke="#f7f1e3" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <path d="M0 -14 L14 -9 L0 -4 Z" fill="#e8463a" className="ms-flag" />
              </g>
            )}
          </svg>
          <div className="flex-1 -mt-px" style={{ background: l.color }}>
            {/* mowing stripes on the hills */}
            <div className="h-full w-full opacity-60" style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 48px, transparent 48px 96px)" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
