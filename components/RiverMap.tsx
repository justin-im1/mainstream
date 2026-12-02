import type { AnsweredItem } from "@/lib/round-summary";
import { answerEmoji } from "@/lib/scoring";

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

/** Your drop's path through the round: main channel when you matched #1, side branches when you didn't. */
export default function RiverMap({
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
  const all = [{ x: CX, y: -10 }, ...pts, { x: CX, y: H + 10 }];

  let route = `M${all[0].x} ${all[0].y}`;
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1];
    const b = all[i];
    const dy = b.y - a.y;
    route += ` C${a.x} ${a.y + dy * 0.5} ${b.x} ${b.y - dy * 0.5} ${b.x} ${b.y}`;
  }

  const draw = animate ? { strokeDasharray: 1, strokeDashoffset: 1, animation: "ms-draw 1.8s cubic-bezier(.5,0,.3,1) 0.3s forwards" } : {};

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Your river: the path your answers took">
      {/* main channel */}
      <path d={`M${CX} -10 V${H + 10}`} stroke="#f5efe0" strokeOpacity="0.14" strokeWidth="44" strokeLinecap="round" />
      <path d={`M${CX} -10 V${H + 10}`} stroke="#f5efe0" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="10 18" className="ms-flow-slow" />
      {/* side branches */}
      {pts.map((p, i) =>
        p.x === CX ? null : (
          <path
            key={`b${i}`}
            d={`M${CX} ${p.y - 52} C${CX} ${p.y - 20} ${p.x} ${p.y - 30} ${p.x} ${p.y} C${p.x} ${p.y + 30} ${CX} ${p.y + 20} ${CX} ${p.y + 52}`}
            fill="none"
            stroke="#f5efe0"
            strokeOpacity="0.12"
            strokeWidth="24"
            strokeLinecap="round"
          />
        ),
      )}

      {/* your route */}
      <path d={route} fill="none" stroke="#081536" strokeWidth="12" strokeLinecap="round" pathLength={1} style={draw} />
      <path d={route} fill="none" stroke="#ff5d4a" strokeWidth="7" strokeLinecap="round" pathLength={1} style={draw} />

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
                <circle r="18" fill="#f5efe0" stroke="#081536" strokeWidth="3.5" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="17" y="1">
                  {answerEmoji(it.result)}
                </text>
              </g>
            </g>
            <g className={animate ? "ms-rise" : ""} style={{ animationDelay: delay }}>
              <text x={186} y={p.y - 6} fill="#f5efe0" fontSize={compact ? 17 : 18} fontWeight={800}>
                {it.emoji} {clip(it.label)}
              </text>
              <text x={186} y={p.y + 16} fill={it.result.isTop ? "#ffc845" : "#f5efe0"} fillOpacity={it.result.isTop ? 1 : 0.65} fontSize="14" fontWeight={700}>
                {it.result.pct}% agree{it.result.isTop ? " · #1" : ""}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
