import type { CSSProperties } from "react";

/** Style for `.fit` mega text: sizes it so the longest word fills the column, capped at `max`. */
export function fitStyle(text: string, max = "5.6rem"): CSSProperties {
  const longest = Math.max(4, ...text.split(/\s+/).map((w) => w.length));
  return { ["--n" as string]: longest, ["--max" as string]: max } as CSSProperties;
}
