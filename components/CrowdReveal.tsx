"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DotShape, moodFor } from "./Dot";
import { answerLabel, type Question } from "@/lib/questions";
import type { AnswerResult } from "@/lib/scoring";
import { playLand, playLaunch } from "@/lib/sound";

// ─── Grouping ────────────────────────────────────────────────

export type Group = { key: string; label: string; count: number; isYou: boolean; pct: number };

/** Answers → groups, in option order. Sliders with many values keep the top 4 + yours, plus "Other". */
export function buildGroups(question: Question, result: AnswerResult): Group[] {
  const counts = result.counts;
  const total = result.total || 1;
  const withPct = (g: Omit<Group, "pct">): Group => ({ ...g, pct: Math.round((g.count / total) * 100) });

  if (question.kind !== "slider") {
    return question.options
      .map((o) => withPct({ key: o, label: o, count: counts[o] ?? 0, isYou: o === result.answer }))
      .filter((g) => g.count > 0 || g.isYou);
  }
  const vals = Object.keys(counts)
    .map(Number)
    .filter((v) => counts[String(v)] > 0)
    .sort((a, b) => a - b);
  const mk = (v: number) =>
    withPct({ key: String(v), label: answerLabel(question, String(v)), count: counts[String(v)], isYou: String(v) === result.answer });
  if (vals.length <= 6) return vals.map(mk);
  const keep = new Set([...vals].sort((a, b) => counts[String(b)] - counts[String(a)]).slice(0, 4).map(String));
  keep.add(result.answer);
  const kept = vals.filter((v) => keep.has(String(v))).map(mk);
  const other = vals.filter((v) => !keep.has(String(v))).reduce((a, v) => a + counts[String(v)], 0);
  if (other > 0) kept.push(withPct({ key: "__other", label: "Other", count: other, isYou: false }));
  return kept;
}

// ─── Layout ──────────────────────────────────────────────────

const MAX_DOTS = 450;
const LABEL_SPACE = 58;

/** One column per answer. Each column is a stack of dots: a unit chart. */
type Pile = Group & { cx: number; colW: number; top: number; dots: number };
type Layout = {
  w: number;
  h: number;
  spacing: number;
  dotR: number;
  youSize: number;
  piles: Pile[];
  you: { x: number; y: number };
  perDot: number;
  targets: { x: number; y: number; mine: boolean }[];
};

function computeLayout(groups: Group[], total: number, w: number): Layout {
  const shown = Math.min(total, MAX_DOTS);
  const perDot = total / Math.max(1, shown);

  // dots per column (you are one of the people in your column)
  const counts = groups.map((g) => {
    if (g.count <= 0) return 0;
    const d = Math.max(1, Math.round((g.count / total) * shown));
    return g.isYou ? d - 1 : d;
  });

  const k = groups.length;
  const gap = k > 4 ? 10 : 18;
  const colW = (w - gap * (k - 1)) / k;
  const youSize = Math.round(Math.min(40, Math.max(28, colW * 0.42)));
  const maxH = Math.round(w * 0.92);
  const headroom = youSize + 12;
  const stackRoom = maxH - LABEL_SPACE - headroom;

  // dot spacing: as big as possible while the tallest column fits
  let sp = 14;
  const rowsFor = (d: number, spc: number) => Math.ceil(d / Math.max(1, Math.floor(colW / spc)));
  while (sp > 3 && Math.max(...counts.map((d) => rowsFor(d, sp))) * sp > stackRoom) sp *= 0.95;
  const tallest = Math.max(1, ...counts.map((d) => rowsFor(d, sp))) * sp;
  // shrink the box when there aren't many dots, so there's no dead space
  const h = Math.round(Math.max(230, Math.min(maxH, headroom + tallest + LABEL_SPACE + 6)));
  const baseline = h - LABEL_SPACE;
  const dotR = Math.max(1.3, sp * 0.36);

  const piles: Pile[] = [];
  const targets: Layout["targets"] = [];
  let you = { x: w / 2, y: baseline - youSize / 2 };
  let seed = 11;
  const jitter = () => (((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5) * sp * 0.22;

  groups.forEach((g, i) => {
    const d = counts[i];
    const x0 = i * (colW + gap);
    const perRow = Math.max(1, Math.floor(colW / sp));
    const used = Math.min(d, perRow) * sp;
    const left = x0 + (colW - Math.max(used, sp)) / 2 + sp / 2;
    const rows = Math.ceil(d / perRow);
    const top = baseline - rows * sp;
    for (let j = 0; j < d; j++) {
      const row = Math.floor(j / perRow);
      const col = j % perRow;
      targets.push({ x: left + col * sp + jitter(), y: baseline - sp / 2 - row * sp + jitter(), mine: g.isYou });
    }
    piles.push({ ...g, cx: x0 + colW / 2, colW, top, dots: d });
    if (g.isYou) you = { x: x0 + colW / 2, y: top - youSize / 2 - 2 };
  });

  return { w, h, spacing: sp, dotR, youSize, piles, you, perDot, targets };
}

// ─── Component ───────────────────────────────────────────────

const INK = "rgba(22, 20, 15, 0.82)";
const MINE = "#ffb393";

export default function CrowdReveal({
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
  const groups = useMemo(() => buildGroups(question, result), [question, result]);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const youRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [settled, setSettled] = useState(false);
  const [landed, setLanded] = useState(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useLayoutEffect(() => {
    const w = boxRef.current?.getBoundingClientRect().width ?? 340;
    setLayout(computeLayout(groups, Math.max(1, result.total), Math.round(w)));
  }, [groups, result.total]);

  useEffect(() => {
    if (!layout) return;
    const canvas = canvasRef.current!;
    const youEl = youRef.current!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = layout.w * dpr;
    canvas.height = layout.h * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    const n = layout.targets.length;
    // deterministic-ish randomness so the pour looks the same on replays
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pos = layout.targets.map(() => ({ x: layout.w / 2 + (rand() - 0.5) * 70, y: -12 - rand() * 90, vx: 0, vy: 0 }));
    // bottom rows land first, so the columns visibly stack up
    const delay = layout.targets.map((t) => 0.05 + rand() * 0.35 + (1 - t.y / layout.h) * 0.7);
    const you = { x: layout.w / 2, y: -layout.youSize, vx: 0, vy: 0 };
    const YOU_DELAY = 1.0;

    const placeYou = (x: number, y: number, squash = 1) => {
      youEl.style.transform = `translate(${x - layout.youSize / 2}px, ${y - layout.youSize / 2}px) scale(${1 / squash}, ${squash})`;
    };
    const draw = () => {
      ctx.clearRect(0, 0, layout.w, layout.h);
      for (let i = 0; i < n; i++) {
        const p = pos[i];
        if (p.y < -layout.dotR) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, layout.dotR, 0, Math.PI * 2);
        ctx.fillStyle = layout.targets[i].mine ? MINE : INK;
        ctx.fill();
      }
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      layout.targets.forEach((t, i) => Object.assign(pos[i], { x: t.x, y: t.y }));
      draw();
      placeYou(layout.you.x, layout.you.y);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: jump straight to the end state
      setLanded(true);
      setSettled(true);
      onDoneRef.current?.();
      return;
    }

    playLaunch();
    let raf = 0;
    let last = performance.now();
    const start = last;
    let didLand = false;
    let didSettle = false;
    const K = 70; // spring stiffness
    const C = 10; // damping (slightly bouncy)

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;
      let moving = false;

      for (let i = 0; i < n; i++) {
        if (t < delay[i]) {
          moving = true;
          continue;
        }
        const p = pos[i];
        const tg = layout.targets[i];
        p.vx += (K * (tg.x - p.x) - C * p.vx) * dt;
        p.vy += (K * (tg.y - p.y) - C * p.vy) * dt + (t - delay[i] < 0.25 ? 260 * dt : 0);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 2 || Math.abs(tg.y - p.y) > 0.5) moving = true;
      }
      draw();

      if (t >= YOU_DELAY) {
        you.vx += (55 * (layout.you.x - you.x) - 9 * you.vx) * dt;
        you.vy += (55 * (layout.you.y - you.y) - 9 * you.vy) * dt;
        you.x += you.vx * dt;
        you.y += you.vy * dt;
        const dist = Math.abs(layout.you.y - you.y);
        if (!didLand && dist < 6 && t > YOU_DELAY + 0.3) {
          didLand = true;
          setLanded(true);
          playLand();
        }
        const squash = didLand ? 1 - Math.max(-0.12, Math.min(0.12, you.vy / 900)) : 1 + Math.min(0.15, Math.abs(you.vy) / 2500);
        placeYou(you.x, you.y, squash);
        if (Math.abs(you.vx) + Math.abs(you.vy) > 3) moving = true;
      } else {
        placeYou(you.x, you.y);
        moving = true;
      }

      if (!didSettle && didLand && t > YOU_DELAY + 1.0) {
        didSettle = true;
        setSettled(true);
        onDoneRef.current?.();
      }
      if (moving || t < 3) raf = requestAnimationFrame(tick);
      else placeYou(layout.you.x, layout.you.y);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layout, animate]);

  const mood = landed ? moodFor(result) : "idle";
  const scale =
    layout && layout.perDot > 1.05 ? `each dot ≈ ${Math.round(layout.perDot)} people` : "each dot = 1 person";

  return (
    <div ref={boxRef} className="relative w-full select-none" style={{ height: layout?.h ?? 320 }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={groups.map((g) => `${g.label}: ${g.pct}%`).join(", ")}
      />
      {/* your dot */}
      <div
        ref={youRef}
        className="absolute left-0 top-0 will-change-transform"
        style={{
          width: layout?.youSize ?? 34,
          height: layout?.youSize ?? 34,
          transform: "translate(-200px, -200px)",
          filter: "drop-shadow(0 6px 8px rgba(255,79,31,0.35))",
        }}
        aria-hidden
      >
        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: "visible" }}>
          <DotShape mood={mood} blink={false} />
        </svg>
      </div>

      {/* labels under each pile */}
      {layout?.piles.map((p) => {
        const width = Math.max(p.colW + 8, 46);
        return (
          <div
            key={p.key}
            className={`absolute text-center transition-all duration-500 ${settled ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`}
            style={{ left: p.cx - width / 2, top: layout.h - LABEL_SPACE + 8, width }}
          >
            <p className={`display tabular-nums leading-none ${p.isYou ? "text-accent text-[1.75rem]" : "text-ink text-[1.35rem]"}`}>
              {p.pct}%
            </p>
            <p className={`mt-1 truncate text-[11px] font-semibold ${p.isYou ? "text-accent" : "text-ink/55"}`}>{p.label}</p>
          </div>
        );
      })}

      <p
        className={`absolute right-0 -bottom-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40 transition-opacity duration-500 ${
          settled ? "opacity-100" : "opacity-0"
        }`}
      >
        {scale}
      </p>
    </div>
  );
}

export function GroupLegend({ question, result }: { question: Question; result: AnswerResult }) {
  const sorted = [...buildGroups(question, result)].sort((x, y) => y.count - x.count);
  return (
    <ul className="space-y-3">
      {sorted.map((g, i) => (
        <li key={g.key} className="ms-rise" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="flex items-baseline justify-between gap-3 text-[15px]">
            <span className={`truncate font-semibold ${g.isYou ? "text-accent" : "text-ink/85"}`}>
              {g.label}
              {g.isYou && <span className="hand ml-2 text-base">← you</span>}
            </span>
            <span className="tabular-nums text-ink/50 text-sm">
              {g.count.toLocaleString()} · <b className="text-ink font-semibold">{g.pct}%</b>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-ink/[0.07] overflow-hidden">
            <div className={`h-full rounded-full ${g.isYou ? "bg-accent" : "bg-ink/70"}`} style={{ width: `${Math.max(1.5, g.pct)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
