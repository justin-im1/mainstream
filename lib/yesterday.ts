// The home-screen teaser for yesterday's final results.
import type { CrowdRow } from "./crowd";

/**
 * "75% wear shoes inside the house": the most lopsided row from the Yesterday page
 * (same rows, so sliders are counted by range here too).
 */
export function headline(rows: CrowdRow[]): string | null {
  const top = [...rows].sort((a, b) => b.pct - a.pct)[0];
  return top ? `${top.pct}% ${top.who}` : null;
}
