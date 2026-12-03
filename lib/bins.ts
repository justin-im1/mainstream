// Slider answers are grouped into a handful of tidy ranges ("0–5 min", "6–10 min", "30+ min")
// for the reveal chart, for rarity, and for "with the crowd". Exact numbers are too fine-grained:
// almost every exact value is "rare", which made the slider everyone's rarest answer.
import { answerLabel, type Question } from "./questions";

type Slider = Extract<Question, { kind: "slider" }>;
export type Bin = { lo: number; hi: number; label: string };

const NICE = [1, 2, 3, 5, 10, 15, 20, 30, 60, 100];
/** Most bands a slider's chart shows, labelled ends ("6 or younger", "18+") included. */
const MAX_BANDS = 6;

export function sliderBins(q: Slider): Bin[] {
  const out: Bin[] = [];
  let lo = q.min;
  let hi = q.max;
  const head = q.minLabel ? { lo: q.min, hi: q.min, label: q.minLabel } : null;
  const tail = q.maxLabel ? { lo: q.max, hi: q.max, label: q.maxLabel } : null;
  if (head) lo++;
  if (tail) hi--;
  const n = hi - lo + 1;
  const maxMiddle = MAX_BANDS - (head ? 1 : 0) - (tail ? 1 : 0);
  if (head) out.push(head);
  if (n > 0) {
    if (n <= maxMiddle) {
      for (let v = lo; v <= hi; v++) out.push({ lo: v, hi: v, label: "" });
    } else {
      // ranges end on round numbers: 0–5, 6–10, 11–15…
      const step = NICE.find((s) => s >= n / (maxMiddle + 1)) ?? Math.ceil(n / maxMiddle);
      const middle: Bin[] = [];
      let a = lo;
      while (a <= hi) {
        let b = Math.max(a, Math.ceil((a + 1) / step) * step);
        if (a === lo && lo % step === 0) b = lo + step; // a range starting on a round number takes a full step
        b = Math.min(b, hi);
        middle.push({ lo: a, hi: b, label: "" });
        a = b + 1;
      }
      // too many ranges? fold the top ones together
      while (middle.length > maxMiddle) {
        const last = middle.pop()!;
        middle[middle.length - 1].hi = last.hi;
      }
      out.push(...middle);
    }
  }
  if (tail) out.push(tail);
  return out.map((b) => ({ ...b, label: b.label || rangeLabel(q, b.lo, b.hi) }));
}

function rangeLabel(q: Slider, lo: number, hi: number): string {
  if (lo === hi) return answerLabel(q, String(lo));
  if (q.format === "time") return `${answerLabel(q, String(lo))}–${answerLabel(q, String(hi))}`;
  return q.unit ? `${lo}–${hi} ${q.unit}` : `${lo}–${hi}`;
}

export function binFor(q: Slider, value: number): Bin {
  const bins = sliderBins(q);
  return bins.find((b) => value >= b.lo && value <= b.hi) ?? bins[bins.length - 1];
}

/** Votes per range, keyed by range label, in order. */
export function binCounts(q: Slider, counts: Record<string, number>): { bin: Bin; count: number }[] {
  return sliderBins(q).map((bin) => {
    let count = 0;
    for (let v = bin.lo; v <= bin.hi; v++) count += counts[String(v)] ?? 0;
    return { bin, count };
  });
}
