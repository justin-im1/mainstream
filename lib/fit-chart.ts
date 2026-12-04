/**
 * How tall a reveal chart can be so the whole reveal (question, chart, answer count,
 * verdict and the Next button) fits on one screen. Never taller than `preferred`,
 * never shorter than `min` (below that the page scrolls instead of squashing the bands).
 *
 * Call it once the reveal's pieces are in the page (they render invisibly before they fade in).
 */
export function fitChartHeight(chart: HTMLElement, preferred: number, min: number): number {
  // the reveal's own column: the element whose children are the question, chart, verdict…
  const root = chart.closest<HTMLElement>("[data-reveal-root]");
  if (!root) return preferred;

  // the chart's row in that column (the slider chart sits in a wrapper)
  let row: HTMLElement = chart;
  while (row.parentElement && row.parentElement !== root) row = row.parentElement;

  // everything under the chart, Next button included
  let below = 0;
  for (let el = row.nextElementSibling as HTMLElement | null; el; el = el.nextElementSibling as HTMLElement | null) {
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.display === "none") continue;
    // the pinned bar's margins are layout tricks (an auto top margin that soaks up spare room,
    // a bottom margin that cancels the page padding), not space it needs
    below += el.classList.contains("action-bar")
      ? el.offsetHeight
      : el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
  }

  // the question shrinks as the reveal starts; count it at its final size, not mid-shrink
  let shrink = 0;
  const prompt = root.querySelector<HTMLElement>("h2");
  if (prompt) {
    const ghost = prompt.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, {
      position: "absolute",
      visibility: "hidden",
      transition: "none",
      animation: "none",
      width: `${prompt.offsetWidth}px`,
    });
    prompt.parentElement!.appendChild(ghost);
    shrink = Math.max(0, prompt.offsetHeight - ghost.offsetHeight);
    ghost.remove();
  }

  const top = chart.getBoundingClientRect().top + window.scrollY - shrink;
  const room = window.innerHeight - top - below - 8;
  return Math.round(Math.max(min, Math.min(preferred, room)));
}
