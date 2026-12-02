"use client";

import { useEffect, useState } from "react";
import { formatCountdown, secondsToMidnight } from "@/lib/streak";

export default function Countdown({ className = "" }: { className?: string }) {
  const [s, setS] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setS(secondsToMidnight());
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
