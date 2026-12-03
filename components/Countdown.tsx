"use client";

import { useEffect, useRef, useState } from "react";
import { formatCountdown, secondsToMidnight } from "@/lib/streak";

/** Time until the next round. Calls `onZero` once, the moment midnight passes. */
export default function Countdown({ className = "", onZero }: { className?: string; onZero?: () => void }) {
  const [s, setS] = useState<number | null>(null);
  const onZeroRef = useRef(onZero);
  useEffect(() => {
    onZeroRef.current = onZero;
  });
  useEffect(() => {
    let prev: number | null = null;
    let fired = false;
    const tick = () => {
      const now = secondsToMidnight();
      // the count only ever goes down; if it jumped back up, midnight just passed
      if (prev !== null && now > prev && !fired) {
        fired = true;
        onZeroRef.current?.();
      }
      prev = now;
      setS(now);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`tabular-nums ${className}`} suppressHydrationWarning>
      {s === null ? "--:--:--" : formatCountdown(s)}
    </span>
  );
}
