import type { AnswerResult } from "@/lib/scoring";

export type Mood = "idle" | "happy" | "ok" | "nervous" | "shook" | "cool" | "npc" | "sly" | "boss";

/** Face for a single answer, by how common it was. */
export function moodFor(r: Pick<AnswerResult, "pct" | "isTop" | "total">): Mood {
  if (r.total <= 1) return "cool";
  if (r.isTop) return "happy";
  if (r.pct >= 25) return "ok";
  if (r.pct >= 10) return "nervous";
  return "shook";
}

const INK = "#16140f";
const ACCENT = "#ff4f1f";

/**
 * Your dot, as raw SVG children in a 100×100 box (circle centered at 50,50, r=44).
 * Use inside any <svg>. Extras (sweat, crown) may poke outside the box.
 */
export function DotShape({ mood = "idle", blink = true, color = ACCENT }: { mood?: Mood; blink?: boolean; color?: string }) {
  return (
    <g>
      <circle cx="50" cy="50" r="44" fill={color} />
      {/* soft highlight */}
      <path d="M22 38 C 25 27, 33 19, 43 16" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
      {/* cheeks */}
      <ellipse cx="26" cy="58" rx="6.5" ry="3.8" fill="#fff" opacity="0.22" />
      <ellipse cx="74" cy="58" rx="6.5" ry="3.8" fill="#fff" opacity="0.22" />
      <Face mood={mood} blink={blink} />
    </g>
  );
}

function Eyes({ blink, rx = 4.4, ry = 6.2 }: { blink: boolean; rx?: number; ry?: number }) {
  return (
    <g className={blink ? "ms-blink" : undefined}>
      <ellipse cx="38" cy="45" rx={rx} ry={ry} fill={INK} />
      <ellipse cx="62" cy="45" rx={rx} ry={ry} fill={INK} />
      <circle cx="39.6" cy="42.4" r="1.6" fill="#fff" />
      <circle cx="63.6" cy="42.4" r="1.6" fill="#fff" />
    </g>
  );
}

function Face({ mood, blink }: { mood: Mood; blink: boolean }) {
  const line = { stroke: INK, strokeWidth: 4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (mood) {
    case "happy":
      return (
        <g {...line}>
          <path d="M32 47 Q38 38 44 47" />
          <path d="M56 47 Q62 38 68 47" />
          <path d="M40 56 Q50 70 60 56 Z" fill={INK} />
        </g>
      );
    case "ok":
      return (
        <g>
          <Eyes blink={blink} />
          <path d="M43 60 Q50 65 57 60" {...line} />
        </g>
      );
    case "nervous":
      return (
        <g>
          <Eyes blink={blink} />
          <path d="M40 62 q3.3 -4 6.6 0 t6.6 0 t6.6 0" {...line} />
          <path d="M84 14 C84 14 77 24 77 28 a7 7 0 0 0 14 0 C91 24 84 14 84 14 Z" fill="#9ddcff" stroke={INK} strokeWidth="2.5" />
        </g>
      );
    case "shook":
      return (
        <g>
          <circle cx="37" cy="44" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="63" cy="44" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
          <circle cx="38" cy="45" r="3.6" fill={INK} />
          <circle cx="62" cy="45" r="3.6" fill={INK} />
          <ellipse cx="50" cy="65" rx="5" ry="6.5" fill={INK} />
        </g>
      );
    case "cool":
      return (
        <g>
          <path d="M24 40 H76 L73 50 Q67 56 59 50 L56 44 H44 L41 50 Q33 56 27 50 Z" fill={INK} />
          <path d="M31 43 L36 43" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <path d="M41 63 Q51 68 60 61" {...line} />
        </g>
      );
    case "npc":
      return (
        <g>
          <circle cx="38" cy="46" r="3.6" fill={INK} />
          <circle cx="62" cy="46" r="3.6" fill={INK} />
          <path d="M42 61 H58" {...line} />
        </g>
      );
    case "sly":
      return (
        <g>
          <path d="M31 33 L44 36" {...line} strokeWidth={3.5} />
          <path d="M56 31 Q63 26 70 30" {...line} strokeWidth={3.5} />
          <path d="M33 46 Q38 43 43 46" {...line} />
          <ellipse cx="62" cy="45" rx="4.4" ry="6.2" fill={INK} />
          <circle cx="63.6" cy="42.4" r="1.6" fill="#fff" />
          <path d="M41 61 Q52 65 61 57" {...line} />
        </g>
      );
    case "boss":
      return (
        <g>
          {/* crown */}
          <path d="M30 6 L37 18 L50 2 L63 18 L70 6 L68 24 H32 Z" fill="#ffc53d" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="50" cy="15" r="2.6" fill={ACCENT} stroke={INK} strokeWidth="1.5" />
          {/* determined eyes */}
          <path d="M30 37 L44 41" {...line} strokeWidth={3.5} />
          <path d="M70 37 L56 41" {...line} strokeWidth={3.5} />
          <ellipse cx="38" cy="47" rx="4" ry="5" fill={INK} />
          <ellipse cx="62" cy="47" rx="4" ry="5" fill={INK} />
          <path d="M40 62 Q50 67 60 62" {...line} />
        </g>
      );
    default:
      return (
        <g>
          <Eyes blink={blink} />
          <path d="M41 58 Q50 66 59 58" {...line} />
        </g>
      );
  }
}

export default function Dot({
  mood = "idle",
  size = 96,
  className = "",
  label,
  blink = true,
}: {
  mood?: Mood;
  size?: number;
  className?: string;
  label?: string;
  blink?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ overflow: "visible" }}
    >
      <DotShape mood={mood} blink={blink} />
    </svg>
  );
}
