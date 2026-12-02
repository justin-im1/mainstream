import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/brand";

export const alt = `${APP_NAME}: are you on par?`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0b1f17";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #0b2e22 0%, #0f3d2c 50%, #1b6440 100%)",
          color: "#f7f1e3",
          fontFamily: "serif",
        }}
      >
        {/* hills */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "#2a7d4e", display: "flex" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "#36925a", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 90, width: 760 }}>
          <div style={{ fontSize: 160, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>{APP_NAME.toLowerCase()}</div>
          <div style={{ fontSize: 50, marginTop: 26, opacity: 0.9, fontFamily: "sans-serif" }}>How normal are you?</div>
          <div style={{ display: "flex", marginTop: 34 }}>
            <div
              style={{
                display: "flex",
                padding: "16px 34px",
                borderRadius: 999,
                background: "#f7f1e3",
                color: INK,
                fontSize: 34,
                fontWeight: 800,
                fontFamily: "sans-serif",
                border: `5px solid ${INK}`,
                boxShadow: `6px 8px 0 ${INK}`,
              }}
            >
              5 holes a day ⛳
            </div>
          </div>
        </div>

        {/* the ball on a tee, with a flag */}
        <svg width="330" height="420" viewBox="0 0 110 140" style={{ position: "absolute", right: 90, top: 90 }}>
          <line x1="92" y1="10" x2="92" y2="118" stroke="#f7f1e3" strokeWidth="2.5" />
          <path d="M92 10 L110 16 L92 22 Z" fill="#e8463a" />
          <path d="M41 110 H59 L53 117 V130 Q50 133 47 130 V117 Z" fill="#ffcd4a" stroke={INK} strokeWidth="2.5" />
          <circle cx="50" cy="74" r="36" fill="#f7f1e3" stroke={INK} strokeWidth="4.5" />
          <circle cx="36" cy="56" r="2.6" fill={INK} opacity="0.12" />
          <circle cx="62" cy="52" r="2.6" fill={INK} opacity="0.12" />
          <circle cx="72" cy="84" r="2.6" fill={INK} opacity="0.12" />
          <ellipse cx="40" cy="76" rx="4.6" ry="6.4" fill={INK} />
          <ellipse cx="60" cy="76" rx="4.6" ry="6.4" fill={INK} />
          <path d="M42 89 Q50 97 58 89" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="29" cy="88" rx="6" ry="3.5" fill="#e8463a" opacity="0.3" />
          <ellipse cx="71" cy="88" rx="6" ry="3.5" fill="#e8463a" opacity="0.3" />
        </svg>
      </div>
    ),
    size,
  );
}
