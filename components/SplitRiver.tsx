"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { BallShape, moodFor } from "./Ball";
import { answerLabel, type Question } from "@/lib/questions";
import { surfaceFor, type AnswerResult } from "@/lib/scoring";
import { playCup, playSplash } from "@/lib/sound";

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
const H = 392;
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
      center: `M${cs},-30 L${cs},${Y_SPLIT} C${cs},${ym} ${cb},${ym} ${cb},${Y_BOTTOM} L${cb},${Y_END - 16}`,
    };
  });
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t: number) => t * t;

const SPLASH = [
  [-34, -30], [-22, -46], [-8, -54], [8, -52], [22, -44], [34, -28], [0, -36],
];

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
  const [splashed, setSplashed] = useState(false);
  const [landed, setLanded] = useState(false);

  const clipRef = useRef<SVGRectElement>(null);
  const dropRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const endRippleRef = useRef<SVGCircleElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const clip = clipRef.current!;
    const drop = dropRef.current!;
    const path = pathRef.current!;
    const endRipple = endRippleRef.current!;
    const total = path.getTotalLength();
    const entry = 70; // path length where the drop hits the water (y = 40)

    const place = (len: number, squash = 1) => {
      const p = path.getPointAtLength(len);
      drop.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${1 / squash} ${squash})`);
    };
    const ring = (el: SVGCircleElement, k: number, maxR: number) => {
      el.setAttribute("r", String(maxR * k));
      el.setAttribute("opacity", String(k <= 0 || k >= 1 ? 0 : 0.9 * (1 - k)));
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      clip.setAttribute("height", String(H + 40));
      place(total);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: jump straight to the end state
      setLanded(true);
      onDoneRef.current?.();
      return;
    }

    let raf = 0;
    let didSplash = false;
    let finished = false;
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      // 1. drop falls into the river (stretching as it falls)
      if (t < 450) place(entry * easeIn(t / 450), 1 + 0.18 * (t / 450));
      // 2. river splits into streams
      const rk = Math.min(1, Math.max(0, (t - 300) / 1200));
      clip.setAttribute("height", String((H + 40) * easeInOut(rk)));
      if (t >= 450 && !didSplash) {
        didSplash = true;
        setSplashed(true);
        playSplash();
      }
      // 3. drop rides its stream (squashes on impact, then settles)
      if (t >= 450) {
        const dk = Math.min(1, (t - 450) / 1450);
        const squash = t < 620 ? 1 - 0.25 * Math.sin(((t - 450) / 170) * Math.PI) : 1;
        place(entry + (total - entry) * easeInOut(dk), squash);
      }
      // 4. ripple where it lands
      ring(endRipple, Math.min(1, Math.max(0, (t - 1900) / 700)), Math.max(22, (you.r - you.l) / 2 + 10));
      if (t >= 1900 && !finished) {
        finished = true;
        playCup();
        setLanded(true);
        onDoneRef.current?.();
      }
      if (t < 2700) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, streams, you]);

  const youEndX = (you.l + you.r) / 2;
  const entryX = (you.a + you.b) / 2;
  const mood = landed ? moodFor(result) : "idle";
  const maxCount = Math.max(...streams.map((s) => s.count));
  const topPct = Math.max(...streams.filter((s) => s.key !== "__other").map((s) => s.pct));
  const colorOf = (s: Laid) => surfaceFor({ pct: s.pct, isTop: s.count === maxCount && s.key !== "__other", topPct }).color;
  const CUP_Y = Y_END - 14;

  return (
    <svg
      viewBox={`0 -40 ${W} ${H + 40}`}
      className="w-full h-auto overflow-visible"
      role="img"
      aria-label={streams.map((s) => `${s.label}: ${s.pct}%`).join(", ")}
    >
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
        {/* mowing stripes */}
        <pattern id={`sr-mow-${uid}`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <rect width="9" height="18" fill="#fff" fillOpacity="0.09" />
        </pattern>
        {/* your lane's outline fades in after the split */}
        <linearGradient id={`sr-you-${uid}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={Y_BOTTOM}>
          <stop offset={Y_SPLIT / Y_BOTTOM} stopColor="#e8463a" stopOpacity="0" />
          <stop offset={(Y_SPLIT + 50) / Y_BOTTOM} stopColor="#e8463a" stopOpacity="1" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#sr-clip-${uid})`}>
        <g mask={`url(#sr-mask-${uid})`}>
          {/* sticker shadow */}
          <g transform="translate(3 5)">
            <rect x={W / 2 - SRC_W / 2} y="0" width={SRC_W} height={Y_SPLIT + 4} fill="#000" fillOpacity="0.35" />
            {streams.map((s) => (
              <path key={`sh-${s.key}`} d={s.path} fill="#000" fillOpacity="0.35" />
            ))}
          </g>
          {/* the tee box everyone starts from */}
          <rect x={W / 2 - SRC_W / 2 + 1} y="0" width={SRC_W - 2} height={Y_SPLIT + 4} fill="#6dbb64" />
          {streams.map((s) => (
            <path key={s.key} d={s.path} fill={colorOf(s)} />
          ))}
          <rect x={W / 2 - SRC_W / 2} y="0" width={SRC_W} height={Y_SPLIT + 4} fill={`url(#sr-mow-${uid})`} />
          {streams.map((s) => (
            <path key={`m-${s.key}`} d={s.path} fill={`url(#sr-mow-${uid})`} />
          ))}
          {/* your lane outline */}
          <path d={you.path} fill="none" stroke={`url(#sr-you-${uid})`} strokeWidth="4" strokeLinejoin="round" />
          {/* shot tracer: red on your lane, faint chalk on the others */}
          {streams.map((s) => (
            <path
              key={`f-${s.key}`}
              d={s.flow}
              fill="none"
              stroke={s.isYou ? "#e8463a" : "#0b1f17"}
              strokeOpacity={s.isYou ? 0.95 : 0.15}
              strokeWidth={s.isYou ? 3.5 : Math.max(1.2, Math.min(2.5, (s.r - s.l) / 6))}
              strokeDasharray={s.isYou ? "2 8" : "10 22"}
              strokeLinecap="round"
              className="ms-flow"
            />
          ))}
          {/* the cup + flag at the end of your lane */}
          <ellipse cx={youEndX} cy={CUP_Y} rx="11" ry="5" fill="#0b1f17" />
          <line x1={youEndX} y1={CUP_Y} x2={youEndX} y2={CUP_Y - 46} stroke="#f7f1e3" strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M${youEndX} ${CUP_Y - 46} L${youEndX + 20} ${CUP_Y - 39} L${youEndX} ${CUP_Y - 32} Z`} fill="#e8463a" className="ms-flag" />
          {streams.map((s) =>
            s.r - s.l >= 30 || s.isYou ? (
              <text
                key={`t-${s.key}`}
                x={(s.l + s.r) / 2}
                y={Y_END + 30}
                textAnchor="middle"
                className="display"
                style={{ fontSize: s.isYou ? 25 : 19 }}
                fill={s.isYou ? "#ff9c8f" : "#f7f1e3"}
                fillOpacity={s.isYou ? 1 : 0.85}
              >
                {s.pct}%
              </text>
            ) : null,
          )}
          {streams.map((s) => {
            const w = s.r - s.l;
            if (w < 30 && !s.isYou) return null;
            const max = Math.max(3, Math.floor((w + 14) / 7.5));
            const text = s.label.length > max ? `${s.label.slice(0, max - 1).trimEnd()}…` : s.label;
            return (
              <text
                key={`l-${s.key}`}
                x={(s.l + s.r) / 2}
                y={Y_END + 50}
                textAnchor="middle"
                style={{ fontSize: 12.5, fontWeight: 700 }}
                fill={s.isYou ? "#ff9c8f" : "#f7f1e3"}
                fillOpacity={s.isYou ? 0.95 : 0.6}
              >
                {text}
              </text>
            );
          })}
        </g>
      </g>

      {/* tee-shot dust */}
      {splashed && (
        <g transform={`translate(${entryX} 40)`}>
          {SPLASH.map(([dx, dy], i) => (
            <circle
              key={i}
              r={i % 2 ? 3 : 4.5}
              fill={i % 3 === 0 ? "#8fd17f" : i % 3 === 1 ? "#f7f1e3" : "#ecd9a3"}
              className="ms-splash"
              style={{ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, animationDelay: `${i * 15}ms` }}
            />
          ))}
        </g>
      )}
      <circle ref={endRippleRef} cx={youEndX} cy={CUP_Y} r="0" fill="none" stroke="#f7f1e3" strokeWidth="3" opacity="0" />

      <path ref={pathRef} d={you.center} fill="none" stroke="none" />
      <g ref={dropRef} transform={`translate(${entryX} -30)`}>
        <g transform="translate(-15 -24) scale(0.3)">
          <BallShape mood={mood} id={`sr-${uid}`} blink={false} />
        </g>
      </g>
    </svg>
  );
}

export function StreamLegend({ question, result }: { question: Question; result: AnswerResult }) {
  const streams = layout(buildStreams(question, result), result.total);
  const sorted = [...streams].sort((x, y) => y.count - x.count);
  return (
    <ul className="space-y-2.5">
      {sorted.map((s, i) => (
        <li key={s.key} className="ms-rise" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="flex items-baseline justify-between gap-3 font-bold">
            <span className={`truncate ${s.isYou ? "text-coral-soft" : "text-foam/90"}`}>
              {s.label}
              {s.isYou && <span className="hand ml-2 text-base text-coral-soft">← you</span>}
            </span>
            <span className="tabular-nums text-foam/70 text-sm">
              {s.count.toLocaleString()} · <b className="text-foam">{s.pct}%</b>
            </span>
          </div>
          <div className="mt-1 h-2.5 rounded-full bg-ink/40 overflow-hidden">
            <div
              className={`h-full rounded-full ${s.isYou ? "bg-coral" : "bg-foam/80"}`}
              style={{ width: `${Math.max(2, s.pct)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
