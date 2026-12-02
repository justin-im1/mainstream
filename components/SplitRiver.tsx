"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { answerLabel, type Question } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";
import { playSplash } from "@/lib/sound";

type Stream = { key: string; label: string; count: number; isYou: boolean };

/** Group the counts into streams (option order, so streams never cross). */
export function buildStreams(question: Question, result: AnswerResult): Stream[] {
  const counts = result.counts;
  if (question.kind !== "slider") {
    return question.options
      .map((o) => ({ key: o, label: o, count: counts[o] ?? 0, isYou: o === result.answer }))
      .filter((s) => s.count > 0 || s.isYou);
  }
  const vals = Object.keys(counts)
    .map(Number)
    .filter((v) => counts[String(v)] > 0)
    .sort((a, b) => a - b);
  if (vals.length <= 6) {
    return vals.map((v) => ({
      key: String(v),
      label: answerLabel(question, String(v)),
      count: counts[String(v)],
      isYou: String(v) === result.answer,
    }));
  }
  // Too many values: keep the top 4 + yours, merge the rest into "Other".
  const top = new Set(
    [...vals].sort((a, b) => counts[String(b)] - counts[String(a)]).slice(0, 4).map(String),
  );
  top.add(result.answer);
  const kept: Stream[] = vals
    .filter((v) => top.has(String(v)))
    .map((v) => ({
      key: String(v),
      label: answerLabel(question, String(v)),
      count: counts[String(v)],
      isYou: String(v) === result.answer,
    }));
  const other = vals.filter((v) => !top.has(String(v))).reduce((a, v) => a + counts[String(v)], 0);
  if (other > 0) kept.push({ key: "__other", label: "Other", count: other, isYou: false });
  return kept;
}

// Geometry (SVG units)
const W = 360;
const SRC_W = 110;
const Y_SPLIT = 90;
const Y_BOTTOM = 290;
const Y_END = 330;
const H = 370;
const GAP = 10;
const SIDE = 10;

type Laid = Stream & { pct: number; a: number; b: number; l: number; r: number; path: string; center: string; flow: string };

function layout(streams: Stream[], total: number): Laid[] {
  const n = streams.length;
  const shares = streams.map((s) => (total > 0 ? s.count / total : 1 / n));

  // top slices inside the source river
  let x = W / 2 - SRC_W / 2;
  const tops = shares.map((sh) => {
    const w = Math.max(2, SRC_W * sh);
    const seg = [x, x + w];
    x += w;
    return seg;
  });
  // normalize tops to exactly fill SRC_W
  const topSpan = x - (W / 2 - SRC_W / 2);
  const tScale = SRC_W / topSpan;
  const t0 = W / 2 - SRC_W / 2;
  const topsN = tops.map(([a, b]) => [t0 + (a - t0) * tScale, t0 + (b - t0) * tScale]);

  // bottom slots
  const avail = W - SIDE * 2 - GAP * (n - 1);
  const raw = shares.map((sh) => Math.max(10, avail * sh));
  const sum = raw.reduce((p, c) => p + c, 0);
  const bScale = Math.min(1, avail / sum);
  const widths = raw.map((w) => w * bScale);
  let bx = (W - (widths.reduce((p, c) => p + c, 0) + GAP * (n - 1))) / 2;

  const ym = (Y_SPLIT + Y_BOTTOM) / 2;
  return streams.map((s, i) => {
    const [a, b] = topsN[i];
    const l = bx;
    const r = bx + widths[i];
    bx = r + GAP;
    const cs = (a + b) / 2;
    const cb = (l + r) / 2;
    return {
      ...s,
      pct: Math.round(shares[i] * 100),
      a,
      b,
      l,
      r,
      path: `M${a},0 L${a},${Y_SPLIT} C${a},${ym} ${l},${ym} ${l},${Y_BOTTOM} L${l},${Y_END} L${r},${Y_END} L${r},${Y_BOTTOM} C${r},${ym} ${b},${ym} ${b},${Y_SPLIT} L${b},0 Z`,
      flow: `M${cs},0 L${cs},${Y_SPLIT} C${cs},${ym} ${cb},${ym} ${cb},${Y_BOTTOM} L${cb},${Y_END}`,
      center: `M${cs},-30 L${cs},${Y_SPLIT} C${cs},${ym} ${cb},${ym} ${cb},${Y_BOTTOM} L${cb},${Y_END - 12}`,
    };
  });
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t: number) => t * t;

export default function SplitRiver({
  question,
  result,
  animate = true,
  onDone,
}: {
  question: Question;
  result: AnswerResult;
  animate?: boolean;
  onDone?: () => void;
}) {
  const streams = useMemo(() => layout(buildStreams(question, result), result.total), [question, result]);
  const you = streams.find((s) => s.isYou) ?? streams[0];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const clipRef = useRef<SVGRectElement>(null);
  const dropRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const splashRef = useRef<SVGCircleElement>(null);
  const endRippleRef = useRef<SVGCircleElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const clip = clipRef.current!;
    const drop = dropRef.current!;
    const path = pathRef.current!;
    const splash = splashRef.current!;
    const endRipple = endRippleRef.current!;
    const total = path.getTotalLength();
    const entry = 70; // path length where the drop hits the water (y = 40)

    const place = (len: number) => {
      const p = path.getPointAtLength(len);
      drop.setAttribute("transform", `translate(${p.x} ${p.y})`);
    };
    const ring = (el: SVGCircleElement, k: number, maxR: number) => {
      el.setAttribute("r", String(maxR * k));
      el.setAttribute("opacity", String(k <= 0 || k >= 1 ? 0 : 0.8 * (1 - k)));
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      clip.setAttribute("height", String(H + 40));
      place(total);
      onDoneRef.current?.();
      return;
    }

    let raf = 0;
    let splashed = false;
    let finished = false;
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      // 1. drop falls into the river
      if (t < 450) place(entry * easeIn(t / 450));
      // 2. river splits into streams
      const rk = Math.min(1, Math.max(0, (t - 300) / 1200));
      clip.setAttribute("height", String((H + 40) * easeInOut(rk)));
      if (t >= 450 && !splashed) {
        splashed = true;
        playSplash();
      }
      ring(splash, Math.min(1, Math.max(0, (t - 450) / 700)), 46);
      // 3. drop rides its stream
      if (t >= 450) {
        const dk = Math.min(1, (t - 450) / 1450);
        place(entry + (total - entry) * easeInOut(dk));
      }
      // 4. ripple where it lands
      ring(endRipple, Math.min(1, Math.max(0, (t - 1900) / 700)), Math.max(18, (you.r - you.l) / 2 + 8));
      if (t >= 1900 && !finished) {
        finished = true;
        onDoneRef.current?.();
      }
      if (t < 2700) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, streams, you]);

  const youEndX = (you.l + you.r) / 2;

  return (
    <svg viewBox={`0 -40 ${W} ${H + 40}`} className="w-full h-auto overflow-visible" role="img"
      aria-label={streams.map((s) => `${s.label}: ${s.pct}%`).join(", ")}>
      <defs>
        <clipPath id={`sr-clip-${uid}`}>
          <rect ref={clipRef} x="-20" y="-40" width={W + 40} height="0" />
        </clipPath>
        <linearGradient id={`sr-fade-${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1="-5" x2="0" y2="70">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`sr-mask-${uid}`} maskUnits="userSpaceOnUse" x="-20" y="-40" width={W + 40} height={H + 80}>
          <rect x="-20" y="-40" width={W + 40} height={H + 80} fill={`url(#sr-fade-${uid})`} />
        </mask>
        
        <linearGradient id={`sr-you-${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={Y_BOTTOM}>
          <stop offset={Y_SPLIT / Y_BOTTOM} stopColor="#e4ecf7" />
          <stop offset={(Y_SPLIT + 70) / Y_BOTTOM} stopColor="#ff6f61" />
        </linearGradient>
        <radialGradient id={`sr-drop-${uid}`} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffd3cd" />
          <stop offset="1" stopColor="#ff6f61" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#sr-clip-${uid})`}>
        <g mask={`url(#sr-mask-${uid})`}>
        {/* seam filler for the source river */}
        <rect x={W / 2 - SRC_W / 2 + 1} y="0" width={SRC_W - 2} height={Y_SPLIT + 4} fill="#e4ecf7" />
        {streams.map((s) => (
          <path key={s.key} d={s.path} fill={s.isYou ? `url(#sr-you-${uid})` : "#e4ecf7"} />
        ))}
        {streams.map((s) => (
          <path
            key={`f-${s.key}`}
            d={s.flow}
            fill="none"
            stroke={s.isYou ? "#fff" : "#0f3d8a"}
            strokeOpacity={s.isYou ? 0.6 : 0.18}
            strokeWidth={Math.max(1, Math.min(3, (s.r - s.l) / 5))}
            strokeDasharray="14 22"
            strokeLinecap="round"
            className="ms-flow"
          />
        ))}
        {streams.map((s) =>
          s.r - s.l >= 26 || s.isYou ? (
            <text
              key={`t-${s.key}`}
              x={(s.l + s.r) / 2}
              y={Y_END + 26}
              textAnchor="middle"
              fontWeight={900}
              fontSize={s.isYou ? 20 : 16}
              fill={s.isYou ? "#ff9a8f" : "#ffffff"}
            >
              {s.pct}%
            </text>
          ) : null,
        )}
        </g>
      </g>

      <circle ref={splashRef} cx={(you.a + you.b) / 2} cy={40} r="0" fill="none" stroke="#fff" strokeWidth="3" opacity="0" />
      <circle ref={endRippleRef} cx={youEndX} cy={Y_END - 12} r="0" fill="none" stroke="#ff9a8f" strokeWidth="3" opacity="0" />

      <path ref={pathRef} d={you.center} fill="none" stroke="none" />
      <g ref={dropRef} transform={`translate(${(you.a + you.b) / 2} -30)`}>
        <circle r="10" fill={`url(#sr-drop-${uid})`} stroke="#fff" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export function StreamLegend({ question, result }: { question: Question; result: AnswerResult }) {
  const streams = layout(buildStreams(question, result), result.total);
  const sorted = [...streams].sort((x, y) => y.count - x.count);
  return (
    <ul className="space-y-2">
      {sorted.map((s) => (
        <li
          key={s.key}
          className={`relative overflow-hidden rounded-2xl px-4 py-2.5 flex items-center justify-between font-bold ${
            s.isYou ? "bg-coral/25 ring-2 ring-coral" : "bg-white/10"
          }`}
        >
          <span
            className={`absolute inset-y-0 left-0 ${s.isYou ? "bg-coral/35" : "bg-white/10"}`}
            style={{ width: `${s.pct}%` }}
          />
          <span className="relative">
            {s.label}
            {s.isYou && <span className="ml-2 text-xs uppercase tracking-wider text-coral-soft">you</span>}
          </span>
          <span className="relative tabular-nums">{s.pct}%</span>
        </li>
      ))}
    </ul>
  );
}
