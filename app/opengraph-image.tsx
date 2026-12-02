import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/brand";

export const alt = `${APP_NAME}: how normal are you?`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0e0e0d";

const ROWS: [number, boolean][][] = [
  [[5, false], [2, true], [3, false]],
  [[2, false], [6, false], [1.2, true], [2, false]],
  [[1.3, true], [7, false], [3, false]],
  [[3, false], [3, false], [4, true]],
  [[5, false], [1, false], [2.4, true], [2, false]],
];

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f3ef", color: INK, fontFamily: "sans-serif", padding: "80px 90px" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", width: 66, height: 22, gap: 4 }}>
              <div style={{ display: "flex", flexGrow: 3, background: INK }} />
              <div style={{ display: "flex", flexGrow: 1.6, background: "#ff4d1a" }} />
              <div style={{ display: "flex", flexGrow: 2, background: INK }} />
            </div>
            <div style={{ display: "flex", fontSize: 44, fontWeight: 800, letterSpacing: -2 }}>mainstream</div>
          </div>
          <div style={{ display: "flex", fontSize: 104, fontWeight: 800, letterSpacing: -5, lineHeight: 0.95, marginTop: 40 }}>How normal are you?</div>
          <div style={{ fontSize: 28, marginTop: 40, opacity: 0.5, fontFamily: "sans-serif" }}>5 questions a day · you vs. everyone</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, flex: 1, marginLeft: 40 }}>
          {ROWS.map((row, r) => (
            <div key={r} style={{ display: "flex", height: 52, gap: 6 }}>
              {row.map(([w, you], i) => (
                <div key={i} style={{ display: "flex", flexGrow: w, flexBasis: 0, background: you ? "#ff4d1a" : INK }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
