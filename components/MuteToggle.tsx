"use client";

import { useEffect, useState } from "react";
import { isMuted, setMuted } from "@/lib/sound";

export default function MuteToggle() {
  const [muted, setM] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after hydration
    setM(isMuted());
  }, []);

  if (muted === null) return null;
  return (
    <button
      aria-label={muted ? "Unmute sounds" : "Mute sounds"}
      onClick={() => {
        setMuted(!muted);
        setM(!muted);
      }}
      className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-50 h-10 w-10 rounded-full bg-white/10 backdrop-blur text-lg grid place-items-center active:scale-95 transition"
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
