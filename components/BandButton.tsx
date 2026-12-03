"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import RippleButton from "./RippleButton";

/** matches the fill transition on .btn-band::before */
const FILL_MS = 420;

function Arrow() {
  return (
    <svg className="band-arrow" width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M1 7h19M14 1l6 6-6 6" />
    </svg>
  );
}

/** The usual "share" glyph: a box with an arrow leaving it, so it reads as "send", not "next page". */
function ShareIcon() {
  return (
    <svg className="band-share" width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 14V2M5.5 6.5 10 2l4.5 4.5" />
      <path d="M6 10H3.5a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 3.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 16.5 10H14" />
    </svg>
  );
}

/**
 * The primary action: a full-width band across the bottom of the screen,
 * like every other bar in the game. Pressing it fills it blue from the left.
 */
export default function BandButton({
  children,
  onClick,
  href,
  disabled,
  pressed,
  onAccent = false,
  hint,
  icon = "arrow",
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  pressed?: boolean;
  /** on the results screen the fill is the accent */
  onAccent?: boolean;
  /** small text on the right, before the arrow */
  hint?: ReactNode;
  /** arrow: goes somewhere · share: opens the share sheet */
  icon?: "arrow" | "share";
}) {
  const router = useRouter();
  const [firing, setFiring] = useState(false);
  const busy = useRef(false);
  const cls = `btn-band ${onAccent ? "btn-band-on-accent" : ""}`;

  // Let the fill sweep all the way across before acting, so it never gets cut off mid-bar.
  // Buttons that control their own pressed state (and timing) act straight away.
  function handle() {
    const act = () => (href ? router.push(href) : onClick?.());
    if (pressed !== undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return act();
    if (busy.current) return;
    busy.current = true;
    setFiring(true);
    setTimeout(() => {
      act();
      // if we're still here (e.g. a sheet closed), reset for next time
      setTimeout(() => {
        busy.current = false;
        setFiring(false);
      }, 300);
    }, FILL_MS);
  }

  const inner = (
    <>
      <span>{children}</span>
      <span className="flex items-center gap-3">
        {hint && <span className="text-[13px] font-medium opacity-55">{hint}</span>}
        {icon === "share" ? <ShareIcon /> : <Arrow />}
      </span>
    </>
  );
  return (
    <RippleButton
      ripple={false}
      onClick={handle}
      onMouseEnter={href ? () => router.prefetch(href) : undefined}
      disabled={disabled}
      data-pressed={pressed || firing ? "true" : undefined}
      className={cls}
    >
      {inner}
    </RippleButton>
  );
}
