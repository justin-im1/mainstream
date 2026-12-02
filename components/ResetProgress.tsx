"use client";

import { useEffect } from "react";

/** Clears saved answers, the "how it works" flag and seed progress, then goes home. */
export default function ResetProgress() {
  useEffect(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("ms:") && key !== "ms:device" && key !== "ms:muted") localStorage.removeItem(key);
    }
    // a fresh device id too, so the server treats you as a new player
    localStorage.removeItem("ms:device");
    window.location.replace("/");
  }, []);
  return <p className="m-auto text-ink/60">Resetting…</p>;
}
