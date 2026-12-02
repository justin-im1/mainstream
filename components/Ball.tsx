import type { AnswerResult } from "@/lib/scoring";

export type Mood = "idle" | "happy" | "ok" | "nervous" | "shook" | "cool";

export function moodFor(r: Pick<AnswerResult, "pct" | "isTop" | "total">): Mood {
  if (r.total <= 1) return "cool";
  if (r.isTop) return "happy";
  if (r.pct >= 25) return "ok";
  if (r.pct >= 10) return "nervous";
  return "shook";
}

const INK = "#0b1f17";

// A dimpled golf ball, centered at (50, 74), radius 40, in a 100×120 box.
const DIMPLES: [number, number][] = [
  [30, 52], [44, 44], [60, 45], [73, 55], [22, 70], [80, 72], [27, 100], [74, 100], [50, 108], [37, 61], [64, 60],
];

/**
 * The golf ball, as raw SVG children (viewBox 0 0 100 120, origin top-left).
 * Use inside any <svg>. `id` keeps gradient ids unique.
 */
export function BallShape({
  mood = "idle",
  id,
  blink = true,
  halo = false,
}: {
  mood?: Mood;
  id: string;
  blink?: boolean;
  /** cream outline so the ball stays visible on busy backgrounds */
  halo?: boolean;
}) {
  return (
    <g>
      <defs>
        <radialGradient id={`bg-${id}`} cx="0.38" cy="0.36" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#f3eee2" />
          <stop offset="1" stopColor="#d9d2c0" />
        </radialGradient>
      </defs>
      {halo && <circle cx="50" cy="74" r="40" fill="#f7f1e3" stroke="#f7f1e3" strokeWidth="14" />}
      <circle cx="50" cy="74" r="40" fill={`url(#bg-${id})`} stroke={INK} strokeWidth="4.5" />
      {DIMPLES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" fill={INK} opacity="0.1" />
      ))}
      {/* shine */}
      <path d="M28 62 C 30 52, 38 44, 46 41" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.95" />
      {/* cheeks */}
      <ellipse cx="27" cy="90" rx="6" ry="3.5" fill="#e8463a" opacity="0.25" />
      <ellipse cx="73" cy="90" rx="6" ry="3.5" fill="#e8463a" opacity="0.25" />

      <Face mood={mood} blink={blink} />
    </g>
  );
}

function Face({ mood, blink }: { mood: Mood; blink: boolean }) {
  const eyeClass = blink ? "ms-blink" : undefined;
  switch (mood) {
    case "happy":
      return (
        <g stroke={INK} strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M33 80 Q39 71 45 80" />
          <path d="M55 80 Q61 71 67 80" />
          <path d="M40 89 Q50 103 60 89 Z" fill={INK} strokeLinejoin="round" />
          <path d="M45 95 Q50 99 55 95" stroke="#ff8a8a" strokeWidth="3" />
        </g>
      );
    case "cool":
      return (
        <g>
          <path d="M28 74 H72 L69 84 Q64 89 57 84 L54 78 H46 L43 84 Q36 89 31 84 Z" fill={INK} />
          <path d="M36 77 L40 77" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <path d="M42 94 Q52 99 59 92" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "nervous":
      return (
        <g>
          <g className={eyeClass}>
            <ellipse cx="39" cy="78" rx="4.2" ry="5.8" fill={INK} />
            <ellipse cx="61" cy="78" rx="4.2" ry="5.8" fill={INK} />
          </g>
          <path d="M40 93 q3.3 -4 6.6 0 t6.6 0 t6.6 0" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* sweat */}
          <path d="M80 50 C80 50 73 60 73 64 a7 7 0 0 0 14 0 C87 60 80 50 80 50 Z" fill="#9fe3ff" stroke={INK} strokeWidth="3" />
        </g>
      );
    case "shook":
      return (
        <g>
          <circle cx="38" cy="77" r="9" fill="#fff" stroke={INK} strokeWidth="3.5" />
          <circle cx="62" cy="77" r="9" fill="#fff" stroke={INK} strokeWidth="3.5" />
          <circle cx="39" cy="78" r="3.6" fill={INK} />
          <circle cx="61" cy="78" r="3.6" fill={INK} />
          <ellipse cx="50" cy="97" rx="5" ry="6.5" fill={INK} />
        </g>
      );
    case "ok":
      return (
        <g>
          <g className={eyeClass}>
            <ellipse cx="39" cy="78" rx="4.4" ry="6" fill={INK} />
            <ellipse cx="61" cy="78" rx="4.4" ry="6" fill={INK} />
            <circle cx="40.5" cy="75.5" r="1.6" fill="#fff" />
            <circle cx="62.5" cy="75.5" r="1.6" fill="#fff" />
          </g>
          <path d="M43 92 Q50 97 57 92" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <g className={eyeClass}>
            <ellipse cx="39" cy="78" rx="4.6" ry="6.4" fill={INK} />
            <ellipse cx="61" cy="78" rx="4.6" ry="6.4" fill={INK} />
            <circle cx="40.6" cy="75.4" r="1.8" fill="#fff" />
            <circle cx="62.6" cy="75.4" r="1.8" fill="#fff" />
          </g>
          <path d="M42 91 Q50 99 58 91" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

export default function Ball({
  mood = "idle",
  size = 96,
  className = "",
  label,
}: {
  mood?: Mood;
  size?: number;
  className?: string;
  label?: string;
}) {
  const id = `b${mood}${size}`;
  return (
    <svg
      viewBox="0 0 100 120"
      width={size}
      height={size * 1.2}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ overflow: "visible" }}
    >
      <BallShape mood={mood} id={id} />
    </svg>
  );
}
