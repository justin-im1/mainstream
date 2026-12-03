import { Fragment, type ReactNode } from "react";

/** Keeps hyphenated words ("3-minute") on one line, so they never wrap as "3- / minute". */
export function noBreakHyphens(text: string): ReactNode {
  const parts = text.split(/(\S*\w-\w\S*)/g);
  return parts.map((p, i) =>
    /\w-\w/.test(p) ? (
      <span key={i} className="whitespace-nowrap">
        {p}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}
