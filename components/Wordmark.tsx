/**
 * The logo is one band from the game: the name knocked out of a black bar
 * (everyone), with a short blue chunk on the end (you).
 */
export function Mark({ light = false, onAccent = false, className = "" }: { light?: boolean; onAccent?: boolean; className?: string }) {
  return (
    <span className={`inline-flex h-[12px] w-[34px] gap-[2px] ${className}`} aria-hidden>
      <span className={`flex-[4] ${light ? "bg-paper" : "bg-ink"}`} />
      <span className={`flex-[1] ${onAccent ? "bg-you" : "bg-accent"}`} />
    </span>
  );
}

export default function Wordmark({
  light = false,
  onAccent = false,
  size = "text-[17px]",
}: {
  light?: boolean;
  onAccent?: boolean;
  size?: string;
}) {
  return (
    <span className={`inline-flex items-stretch ${size} h-[1.4em] leading-none select-none`} aria-label="Mainstream" role="img">
      <span
        aria-hidden
        className={`mega uppercase flex items-center pl-[0.36em] pr-[0.4em] pt-[0.1em] tracking-[0.035em] ${
          light ? "bg-paper text-ink" : "bg-ink text-paper"
        }`}
      >
        Mainstream
      </span>
      <span aria-hidden className={`w-[0.5em] ml-[0.12em] ${onAccent ? "bg-you" : "bg-accent"}`} />
    </span>
  );
}
