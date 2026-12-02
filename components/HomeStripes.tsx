/** The brand mark at full size: five stripes, each with your orange slice, gently breathing. */

// [width A, width B, isYou] per slice; widths ease back and forth between A and B
const ROWS: [number, number, boolean][][] = [
  [[5, 4, false], [2, 3, true], [3, 3, false]],
  [[2, 3, false], [6, 5, false], [1, 1.4, true], [2, 2, false]],
  [[1.2, 1, true], [7, 6, false], [3, 4, false]],
  [[3, 4, false], [3, 2, false], [4, 4.5, true]],
  [[5, 4.5, false], [1, 1.5, false], [2.4, 2, true], [2, 2.2, false]],
];

export default function HomeStripes() {
  return (
    <div className="relative w-full">
      <div className="flex flex-col gap-[6px]" aria-hidden>
        {ROWS.map((row, r) => (
          <div key={r} className="ms-grow flex h-[30px] gap-[3px]" style={{ animationDelay: `${120 + r * 90}ms` }}>
            {row.map(([a, b, you], i) => (
              <span
                key={i}
                className={you ? "bg-accent" : "bg-ink"}
                style={{
                  flexBasis: 0,
                  ["--a" as string]: a,
                  ["--b" as string]: b,
                  flexGrow: a,
                  animation: `ms-breathe ${6 + ((r + i) % 4)}s ease-in-out ${(r * 0.7 + i * 0.4).toFixed(1)}s infinite`,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
