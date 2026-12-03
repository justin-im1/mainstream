"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * Keeps <html data-path> in step with the current page, before it paints. CSS uses it to hide
 * the home page for players who already finished today, while the redirect to results lands.
 * (A :has() check won't do: earlier pages stay mounted, hidden, in the background.)
 */
export default function PathMarker() {
  const path = usePathname();
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-path", path);
  }, [path]);
  return null;
}
