import { levelFor, type AnswerResult } from "@/lib/scoring";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Round so server and browser render identical coordinates (trig can differ in the last digit). */
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * A tiny crowd with your dot: right in the middle when you gave the most common
 * answer, drifting out when you didn't, and off on its own when you were rare.
 */
export default function MiniCrowd({ result, size = 56 }: { result: Pick<AnswerResult, "pct" | "isTop">; size?: number }) {
  const level = levelFor(result);
  const inside = level.key === "crowd";
  const hole = inside ? 4 : 0;
  const dots = Array.from({ length: 24 }, (_, i) => {
    const k = i + hole + 0.5;
    const r = 3.3 * Math.sqrt(k);
    return { x: r2(26 + r * Math.cos(k * GOLDEN)), y: r2(30 + r * Math.sin(k * GOLDEN)) };
  });
  const you = inside ? { x: 26, y: 30 } : level.key === "minority" ? { x: 47, y: 18 } : { x: 54, y: 8 };
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} aria-label={level.name} role="img" style={{ overflow: "visible" }}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1.9" fill="#16140f" fillOpacity="0.78" />
      ))}
      <circle cx={you.x} cy={you.y} r="5.4" fill="#ff4f1f" />
    </svg>
  );
}
