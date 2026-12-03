"use client";

import { useRouter } from "next/navigation";
import Countdown from "./Countdown";

/** The countdown to Day 1; at midnight the home page reloads its data and the game opens. */
export default function LaunchCountdown({ className = "" }: { className?: string }) {
  const router = useRouter();
  return <Countdown className={className} onZero={() => router.refresh()} />;
}
