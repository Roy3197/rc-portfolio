import type { CSSProperties } from "react";

// Glowing paper sky-lanterns drifting up through the night-time footer.
// Pure CSS animation; brightness follows the --night token.
const LANTERNS = [
  { x: 6, size: 46, dur: 19, delay: -2 },
  { x: 18, size: 30, dur: 24, delay: -14 },
  { x: 31, size: 38, dur: 21, delay: -7 },
  { x: 47, size: 26, dur: 27, delay: -19 },
  { x: 58, size: 52, dur: 18, delay: -11 },
  { x: 71, size: 34, dur: 23, delay: -4 },
  { x: 83, size: 42, dur: 20, delay: -16 },
  { x: 93, size: 28, dur: 26, delay: -9 },
];

function Lantern({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 60 84" width={size} height={size * 1.4} aria-hidden>
      <defs>
        <radialGradient id="lantern-body" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset="0.45" stopColor="#ffb25a" />
          <stop offset="1" stopColor="#e2542f" />
        </radialGradient>
      </defs>
      <path d="M8 18 Q4 42 10 66 Q30 74 50 66 Q56 42 52 18 Q30 10 8 18 Z" fill="url(#lantern-body)" />
      {/* bamboo ribs */}
      {[26, 36, 46, 56].map((y) => (
        <path key={y} d={`M7 ${y} Q30 ${y + 5} 53 ${y}`} fill="none" stroke="#b8401f" strokeOpacity="0.45" strokeWidth="1.2" />
      ))}
      <rect x="14" y="12" width="32" height="7" rx="2" fill="#3b2a1e" />
      <rect x="16" y="65" width="28" height="6" rx="2" fill="#3b2a1e" />
      <path d="M30 71 V82" stroke="#3b2a1e" strokeWidth="1.5" />
      <text x="30" y="49" textAnchor="middle" fontSize="16" fill="#9c2f17" fillOpacity="0.8" style={{ fontFamily: "var(--font-jp)", fontWeight: 700 }}>
        縁
      </text>
    </svg>
  );
}

export default function Lanterns() {
  return (
    <div aria-hidden className="lanterns pointer-events-none absolute inset-0 overflow-hidden">
      {LANTERNS.map((l, i) => (
        <div
          key={i}
          className="lantern absolute bottom-0"
          style={
            {
              left: `${l.x}%`,
              animationDuration: `${l.dur}s`,
              animationDelay: `${l.delay}s`,
            } as CSSProperties
          }
        >
          <div className="lantern-sway" style={{ animationDuration: `${4 + (i % 3)}s` }}>
            <div className="lantern-glow" style={{ width: l.size * 2.4, height: l.size * 2.4 }} />
            <Lantern size={l.size} />
          </div>
        </div>
      ))}
    </div>
  );
}
