import { ImageResponse } from "next/og";

export const alt = "Mainstream: Go with the flow";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(170deg, #0a1a4a 0%, #0f3d8a 45%, #0e9aa7 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 140 }}>🌊</div>
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -3 }}>Mainstream</div>
        <div style={{ fontSize: 48, opacity: 0.85, marginTop: 10 }}>Can you think like everyone else?</div>
        <div
          style={{
            marginTop: 40,
            padding: "16px 44px",
            borderRadius: 999,
            background: "#ff6f61",
            fontSize: 40,
            fontWeight: 800,
          }}
        >
          5 questions a day · Go with the flow
        </div>
      </div>
    ),
    size,
  );
}
