import { APP_NAME } from "@/lib/brand";

/** The name, letters gently bobbing, with a putt line rolling into a cup underneath. */
export default function Wordmark({ size = "text-[5rem]" }: { size?: string }) {
  const letters = APP_NAME.toLowerCase().split("");
  return (
    <div className="relative inline-block pb-5">
      <h1 className={`display ${size} text-foam`} aria-label={APP_NAME}>
        {letters.map((ch, i) =>
          ch === " " ? (
            <span key={i} aria-hidden className="inline-block w-[0.22em]" />
          ) : (
            <span key={i} aria-hidden className="ms-letter" style={{ animationDelay: `${i * 0.12}s` }}>
              {ch}
            </span>
          ),
        )}
      </h1>
      <svg viewBox="0 0 300 30" className="absolute bottom-0 left-0 w-full h-7" aria-hidden>
        {/* ball */}
        <circle cx="10" cy="16" r="7" fill="#f7f1e3" stroke="#0b1f17" strokeWidth="2.5" />
        {/* putt line */}
        <path d="M22 16 C 90 26, 180 6, 262 16" fill="none" stroke="#f7f1e3" strokeOpacity="0.7" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
        {/* cup + flag */}
        <ellipse cx="276" cy="18" rx="11" ry="4" fill="#0b1f17" />
        <line x1="276" y1="18" x2="276" y2="-6" stroke="#f7f1e3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M276 -6 L294 0 L276 6 Z" fill="#e8463a" className="ms-flag" />
      </svg>
    </div>
  );
}
