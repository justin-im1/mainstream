/** The logo: a single stripe (everyone, you, everyone) and the name. */
export function Mark({ light = false, onAccent = false, className = "" }: { light?: boolean; onAccent?: boolean; className?: string }) {
  const ink = light ? "bg-paper" : "bg-ink";
  return (
    <span className={`inline-flex h-[10px] w-[30px] gap-[2px] ${className}`} aria-hidden>
      <span className={`flex-[3] ${ink}`} />
      <span className={`flex-[1.6] ${onAccent ? "bg-white" : "bg-accent"}`} />
      <span className={`flex-[2] ${ink}`} />
    </span>
  );
}

export default function Wordmark({
  light = false,
  onAccent = false,
  size = "text-[19px]",
}: {
  light?: boolean;
  onAccent?: boolean;
  size?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${light ? "text-paper" : "text-ink"}`} aria-label="Mainstream">
      <Mark light={light} onAccent={onAccent} />
      <span aria-hidden className={`${size} font-[750] tracking-[-0.045em]`}>
        mainstream
      </span>
    </span>
  );
}
