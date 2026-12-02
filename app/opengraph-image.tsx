import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/brand";

export const alt = `${APP_NAME}: how normal are you?`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#16140f";
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export default function Image() {
  const dots = Array.from({ length: 260 }, (_, i) => {
    const k = i + 0.5;
    const r = 15 * Math.sqrt(k);
    return { x: 900 + r * Math.cos(k * GOLDEN) * 1.1, y: 330 + r * Math.sin(k * GOLDEN) * 0.95 };
  });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#f2eee6", color: INK, fontFamily: "serif" }}>
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x - 6,
              top: d.y - 6,
              width: 12,
              height: 12,
              borderRadius: 999,
              background: INK,
              opacity: 0.2 + ((i * 13) % 10) / 14,
              display: "flex",
            }}
          />
        ))}
        {/* you */}
        <div style={{ position: "absolute", left: 1046, top: 96, width: 64, height: 64, borderRadius: 999, background: "#ff4f1f", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 90, width: 700 }}>
          <div style={{ display: "flex", fontSize: 150, letterSpacing: -6, lineHeight: 1 }}>
            Mainstream<span style={{ color: "#ff4f1f" }}>.</span>
          </div>
          <div style={{ fontSize: 46, marginTop: 28, opacity: 0.7, fontFamily: "sans-serif" }}>How normal are you?</div>
          <div style={{ display: "flex", marginTop: 40 }}>
            <div style={{ display: "flex", padding: "16px 34px", borderRadius: 999, background: INK, color: "#f2eee6", fontSize: 32, fontFamily: "sans-serif" }}>
              5 questions a day · you vs. everyone
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
