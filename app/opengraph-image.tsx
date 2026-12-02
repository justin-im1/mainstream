import { ImageResponse } from "next/og";

export const alt = "Mainstream: think like everyone else";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#081536";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #0a1b4d 0%, #0d2a6a 45%, #0f6f93 100%)",
          color: "#f5efe0",
          fontFamily: "sans-serif",
        }}
      >
        {/* water */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "#11a3a0", opacity: 0.55, display: "flex" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 95, background: "#0b6c95", opacity: 0.6, display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 90, width: 760 }}>
          <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>mainstream</div>
          <div style={{ width: 600, height: 12, borderRadius: 6, background: "#ff5d4a", marginTop: 14, display: "flex" }} />
          <div style={{ fontSize: 46, marginTop: 34, opacity: 0.9 }}>Can you think like everyone else?</div>
          <div style={{ display: "flex", marginTop: 34 }}>
            <div
              style={{
                display: "flex",
                padding: "16px 34px",
                borderRadius: 999,
                background: "#f5efe0",
                color: INK,
                fontSize: 34,
                fontWeight: 800,
                border: `5px solid ${INK}`,
                boxShadow: `6px 8px 0 ${INK}`,
              }}
            >
              5 questions a day 🌊
            </div>
          </div>
        </div>

        {/* the drop */}
        <svg width="300" height="360" viewBox="0 0 100 120" style={{ position: "absolute", right: 110, top: 110 }}>
          <path d="M50 6 C50 6 13 52 13 77 A37 37 0 0 0 87 77 C87 52 50 6 50 6 Z" fill="#ff5d4a" stroke={INK} strokeWidth="4.5" />
          <path d="M31 62 C33 50 40 40 45 33" fill="none" stroke="#fff6ea" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="39" cy="78" rx="4.6" ry="6.4" fill={INK} />
          <ellipse cx="61" cy="78" rx="4.6" ry="6.4" fill={INK} />
          <path d="M42 91 Q50 99 58 91" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="27" cy="90" rx="6" ry="3.5" fill="#ff2f6e" opacity="0.3" />
          <ellipse cx="73" cy="90" rx="6" ry="3.5" fill="#ff2f6e" opacity="0.3" />
        </svg>
      </div>
    ),
    size,
  );
}
