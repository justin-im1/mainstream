import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Are you mainstream?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0c0e18";
const PAPER = "#f2f0ea";
const ACCENT = "#2a45ff";

const ROWS: [number, boolean][][] = [
  [[5, false], [2, true], [3, false]],
  [[2, false], [6, false], [1.2, true], [2, false]],
  [[1.3, true], [7, false], [3, false]],
  [[3, false], [3, false], [4, true]],
  [[5, false], [1, false], [2.4, true], [2, false]],
];

export default async function Image() {
  // Static cuts of Bricolage Grotesque (the site's font): condensed extra-bold for the poster type, medium for text
  const dir = join(process.cwd(), "assets/fonts");
  const [mega, text] = await Promise.all([
    readFile(join(dir, "BricolageGrotesque-Condensed-ExtraBold.ttf")),
    readFile(join(dir, "BricolageGrotesque-Medium.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, color: INK, fontFamily: "Bricolage", padding: "72px 84px" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
          <div style={{ display: "flex", height: 54 }}>
            <div style={{ display: "flex", alignItems: "center", background: INK, color: PAPER, fontFamily: "Mega", fontSize: 40, letterSpacing: 1.5, padding: "6px 18px 0" }}>
              MAINSTREAM
            </div>
            <div style={{ display: "flex", width: 27, marginLeft: 6, background: ACCENT }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Mega", fontSize: 150, lineHeight: 0.86, letterSpacing: 0 }}>
            <div style={{ display: "flex" }}>ARE YOU</div>
            <div style={{ display: "flex" }}>MAIN</div>
            <div style={{ display: "flex" }}>
              STREAM<span style={{ color: ACCENT }}>?</span>
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "rgba(12,14,24,0.6)" }}>5 questions a day · you vs. everyone</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, flex: 1, marginLeft: 56 }}>
          {ROWS.map((row, r) => (
            <div key={r} style={{ display: "flex", height: 58, gap: 5 }}>
              {row.map(([w, you], i) => (
                <div key={i} style={{ display: "flex", flexGrow: w, flexBasis: 0, background: you ? ACCENT : INK }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Mega", data: mega, weight: 800, style: "normal" },
        { name: "Bricolage", data: text, weight: 500, style: "normal" },
      ],
    },
  );
}
