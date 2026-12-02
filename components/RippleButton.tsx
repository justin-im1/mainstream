"use client";

import { useState, type ButtonHTMLAttributes, type PointerEvent } from "react";
import { playTap } from "@/lib/sound";

type Ripple = { id: number; x: number; y: number; size: number };

/** A button with a water ripple, a bloop and a tiny haptic tick on tap. */
export default function RippleButton({
  children,
  className = "",
  onPointerDown,
  sound = true,
  ripple = true,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { sound?: boolean; ripple?: boolean }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  function handleDown(e: PointerEvent<HTMLButtonElement>) {
    if (!rest.disabled && ripple) {
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.2;
      const r = { id: Date.now() + Math.random(), x: e.clientX - rect.left, y: e.clientY - rect.top, size };
      setRipples((rs) => [...rs, r]);
      setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== r.id)), 650);
    }
    if (!rest.disabled) {
      if (sound) playTap();
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(8);
    }
    onPointerDown?.(e);
  }

  return (
    <button {...rest} onPointerDown={handleDown} className={`relative ${className}`}>
      <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        {ripples.map((r) => (
          <span key={r.id} className="ms-ripple" style={{ left: r.x, top: r.y, width: r.size, height: r.size }} />
        ))}
      </span>
      {children}
    </button>
  );
}
