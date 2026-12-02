"use client";

import { useState, type ButtonHTMLAttributes, type PointerEvent } from "react";
import { playTap } from "@/lib/sound";

type Ripple = { id: number; x: number; y: number; size: number };

/** A button with a water ripple + bloop sound on tap. */
export default function RippleButton({
  children,
  className = "",
  onPointerDown,
  sound = true,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { sound?: boolean }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  function handleDown(e: PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const r = { id: Date.now() + Math.random(), x: e.clientX - rect.left, y: e.clientY - rect.top, size };
    setRipples((rs) => [...rs, r]);
    setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== r.id)), 650);
    if (sound && !rest.disabled) playTap();
    onPointerDown?.(e);
  }

  return (
    <button {...rest} onPointerDown={handleDown} className={`relative overflow-hidden ${className}`}>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ms-ripple"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
      <span className="relative">{children}</span>
    </button>
  );
}
