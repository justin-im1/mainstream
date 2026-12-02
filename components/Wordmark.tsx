/** "Mainstream", set like a magazine masthead: roman + italic. */
export default function Wordmark({ size = "text-[4.6rem]" }: { size?: string }) {
  return (
    <h1 className={`display ${size} text-ink tracking-[-0.035em]`} aria-label="Mainstream">
      <span aria-hidden>Main</span>
      <span aria-hidden className="italic">stream</span>
      <span aria-hidden className="text-accent">.</span>
    </h1>
  );
}
