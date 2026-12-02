/** Decorative animated river for the home screen. Pure SVG + CSS. */
export default function HomeRiver() {
  const meander = "M200 -10 C 120 50, 290 110, 200 170 S 110 280, 200 340";
  return (
    <svg viewBox="0 0 400 330" className="w-full h-auto" aria-hidden>
      <defs>
        <linearGradient id="hr-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id="hr-drop" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffd3cd" />
          <stop offset="1" stopColor="#ff6f61" />
        </radialGradient>
      </defs>

      {/* riverbed */}
      <path d={meander} fill="none" stroke="url(#hr-water)" strokeWidth="96" strokeLinecap="round" />
      <path d={meander} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="64" strokeLinecap="round" />

      {/* flowing currents */}
      <g fill="none" stroke="#ffffff" strokeLinecap="round">
        <path d={meander} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="18 30" className="ms-flow" />
        <path d={meander} transform="translate(-22 0)" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="10 40" className="ms-flow-slow" />
        <path d={meander} transform="translate(22 0)" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="8 34" className="ms-flow-slow" />
      </g>

      {/* your drop */}
      <g className="ms-bob" style={{ transformOrigin: "center" }}>
        <path
          d="M200 118 C 200 118, 184 140, 184 152 a16 16 0 0 0 32 0 C 216 140, 200 118, 200 118 Z"
          fill="url(#hr-drop)"
          stroke="#fff"
          strokeOpacity="0.7"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
