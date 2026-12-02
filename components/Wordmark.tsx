/** "mainstream" with letters bobbing like they're floating, and a wave underline. */
export default function Wordmark({ size = "text-[4.4rem]" }: { size?: string }) {
  const letters = "mainstream".split("");
  return (
    <div className="relative inline-block">
      <h1 className={`display ${size} lowercase text-foam`} aria-label="Mainstream">
        {letters.map((ch, i) => (
          <span key={i} aria-hidden className="ms-letter" style={{ animationDelay: `${i * 0.12}s` }}>
            {ch}
          </span>
        ))}
      </h1>
      <svg viewBox="0 0 300 18" className="absolute -bottom-3 left-0 w-full h-4" aria-hidden preserveAspectRatio="none">
        <path
          d="M2 10 Q 17 2 32 10 T 62 10 T 92 10 T 122 10 T 152 10 T 182 10 T 212 10 T 242 10 T 272 10 T 298 10"
          fill="none"
          stroke="#ff5d4a"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="12 0"
        />
      </svg>
    </div>
  );
}
