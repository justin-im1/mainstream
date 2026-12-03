import type { AnsweredItem } from "@/lib/round-summary";

/**
 * Your five answers as plain sentences: "18% get annoyed when plans get canceled".
 * Same wording as the rarest answer, so it reads without a legend; that one's number is blue.
 */
export default function YourAnswers({
  items,
  rarestId,
  size = "md",
  animate = false,
}: {
  items: AnsweredItem[];
  rarestId?: string;
  size?: "sm" | "md";
  animate?: boolean;
}) {
  const sm = size === "sm";
  return (
    <ul className="border-b hairline">
      {items.map((a, i) => (
        <li
          key={a.questionId}
          className={`flex items-baseline gap-4 border-t hairline ${sm ? "py-[7px]" : "py-[min(0.75rem,0.95dvh)]"} ${animate ? "ms-rise" : ""}`}
          style={animate ? { animationDelay: `${700 + i * 70}ms` } : undefined}
        >
          <span
            className={`mega tabular-nums shrink-0 text-right ${sm ? "w-11 text-[20px]" : "w-14 text-[min(26px,3.5dvh)]"} ${
              a.questionId === rarestId ? "text-accent" : ""
            }`}
          >
            {a.result.pct}%
          </span>
          <span className={`text-pretty leading-snug ${sm ? "text-[13px]" : "text-[min(15px,2.15dvh)]"} text-ink/80`}>{a.who}</span>
        </li>
      ))}
    </ul>
  );
}
