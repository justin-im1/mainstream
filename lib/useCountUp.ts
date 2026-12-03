"use client";

import { useEffect, useState } from "react";

/**
 * Counts up to `target` with an ease-out, starting from `from` (0 by default).
 * Jumps straight there with reduced motion, or when `skip` is set.
 */
export function useCountUp(target: number, ms = 1100, delay = 0, from = 0, skip = false) {
  const [v, setV] = useState(from);
  useEffect(() => {
    // skip: already seen this visit, so show the number as it is
    if (skip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- jump straight to the final value
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / ms));
      setV(Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay, from, skip]);
  return v;
}
