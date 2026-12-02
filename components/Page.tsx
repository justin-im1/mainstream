import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page so route changes crossfade: the old page fades out quickly,
 * the new one fades in with a slight rise. Pages only, never the layout
 * (layouts persist, so their enter/exit never fire).
 */
export default function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div className="flex-1 flex flex-col">{children}</div>
    </ViewTransition>
  );
}
