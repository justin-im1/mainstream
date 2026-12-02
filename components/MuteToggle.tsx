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
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      aria-pressed={!muted}
      onClick={() => {
        setMuted(!muted);
        setM(!muted);
      }}
      className="fixed top-[max(0.85rem,env(safe-area-inset-top))] right-[max(0.85rem,calc(50vw-14rem+0.85rem))] z-50 h-10 w-10 rounded-full grid place-items-center text-foam/80 hover:text-foam bg-ink/30 backdrop-blur-sm ring-1 ring-foam/15 active:scale-90 transition"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 10v4h3l5 4V6L7 10H4z" fill="currentColor" stroke="none" />
        {muted ? (
          <path d="M16 9l5 6M21 9l-5 6" />
        ) : (
          <>
            <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
            <path d="M18.5 7a7 7 0 0 1 0 10" />
          </>
        )}
      </svg>
    </button>
  );
}
