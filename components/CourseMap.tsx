import type { AnsweredItem } from "@/lib/round-summary";
import { surfaceFor } from "@/lib/scoring";

const W = 360;
const CX = 86; // main channel center
const TOP = 26;
const STEP = 92;

function nodeX(item: AnsweredItem, i: number) {
  if (item.result.isTop) return CX;
  const side = i % 2 === 0 ? -1 : 1;
  const dist = 32 + (1 - Math.min(item.result.pct, 50) / 50) * 30; // further out = rarer answer
  return CX + side * dist;
}

const clip = (s: string, n = 15) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Your ball's path through the round: down the fairway when you matched the most common answer, off into the rough, sand or water when you didn't. */
export default function CourseMap({
  items,
  animate = true,
  compact = false,
}: {
  items: AnsweredItem[];
  animate?: boolean;
  compact?: boolean;
}) {
  const H = TOP * 2 + STEP * (items.length - 1) + 40;
  const pts = items.map((it, i) => ({ x: nodeX(it, i), y: TOP + 20 + i * STEP }));
  const all = [{ x: CX, y: -10 }, ...pts, { x: CX, y: H - 8 }];

  let route = `M${all[0].x} ${all[0].y}`;
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1];
    const b = all[i];
    const dy = b.y - a.y;
    route += ` C${a.x} ${a.y + dy * 0.5} ${b.x} ${b.y - dy * 0.5} ${b.x} ${b.y}`;
  }

  const draw = animate ? { strokeDasharray: 1, strokeDashoffset: 1, animation: "ms-draw 1.8s cubic-bezier(.5,0,.3,1) 0.3s forwards" } : {};

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Your round: where each answer landed">
      {/* the fairway */}
      <path d={`M${CX} -10 V${H + 10}`} stroke="#8fd17f" strokeOpacity="0.3" strokeWidth="46" strokeLinecap="round" />
      <path d={`M${CX} -10 V${H + 10}`} stroke="#f7f1e3" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="10 18" />
      {/* where each off-fairway shot landed: rough, sand or water */}
      {pts.map((p, i) => {
        if (p.x === CX) return null;
        const surface = surfaceFor(items[i].result);
        return (
          <g key={`b${i}`}>
            <path
              d={`M${CX} ${p.y - 46} C${CX} ${p.y - 18} ${p.x} ${p.y - 26} ${p.x} ${p.y} C${p.x} ${p.y + 26} ${CX} ${p.y + 18} ${CX} ${p.y + 46}`}
              fill="none"
              stroke="#8fd17f"
              strokeOpacity="0.14"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <ellipse cx={p.x} cy={p.y} rx="30" ry="21" fill={surface.color} fillOpacity="0.55" />
          </g>
        );
      })}
      {/* the hole at the end */}
      <ellipse cx={CX} cy={H - 6} rx="10" ry="4" fill="#0b1f17" />
      <line x1={CX} y1={H - 6} x2={CX} y2={H - 42} stroke="#f7f1e3" strokeWidth="2.5" strokeLinecap="round" />
      <path d={`M${CX} ${H - 42} L${CX + 18} ${H - 36} L${CX} ${H - 30} Z`} fill="#e8463a" className="ms-flag" />

      {/* your route */}
      <path d={route} fill="none" stroke="#0b1f17" strokeWidth="11" strokeLinecap="round" pathLength={1} style={draw} />
      <path d={route} fill="none" stroke="#f7f1e3" strokeWidth="6" strokeLinecap="round" pathLength={1} style={draw} />

      {/* nodes + labels */}
      {items.map((it, i) => {
        const p = pts[i];
        const delay = animate ? `${0.45 + i * 0.3}s` : "0s";
        return (
          <g key={it.questionId}>
            <g transform={`translate(${p.x} ${p.y})`}>
              <g
                className={animate ? "ms-pop" : ""}
                style={{ animationDelay: delay, transformBox: "fill-box", transformOrigin: "center" }}
              >
                <circle r="18" fill="#f7f1e3" stroke="#0b1f17" strokeWidth="3.5" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="17" y="1">
                  {surfaceFor(it.result).emoji}
                </text>
              </g>
            </g>
            <g className={animate ? "ms-rise" : ""} style={{ animationDelay: delay }}>
              <text x={186} y={p.y - 6} fill="#f7f1e3" fontSize={compact ? 17 : 18} fontWeight={800}>
                {it.emoji} {clip(it.label)}
              </text>
              <text x={186} y={p.y + 16} fill={it.result.isTop ? "#8fd17f" : "#f7f1e3"} fillOpacity={it.result.isTop ? 1 : 0.65} fontSize="14" fontWeight={700}>
                {it.result.pct}% same as you
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
