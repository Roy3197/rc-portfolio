"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";

/* Shared tones derived from the theme tokens so every illustration works in light and dark mode. */
const tone = (pct: number) => `color-mix(in srgb, var(--ink) ${pct}%, var(--paper))`;
const INK = "var(--ink)";
const CARD = "var(--card)";

/* ------------------------------------------------------------------ */
/* Origami crane                                                       */
/* ------------------------------------------------------------------ */
export function Crane({
  className,
  style,
  flap = true,
  accent = "var(--shu)",
}: {
  className?: string;
  style?: CSSProperties;
  flap?: boolean;
  accent?: string;
}) {
  const reduce = useReducedMotion();
  const wing = !flap || reduce ? undefined : { scaleY: [1, 0.35, 1] };
  return (
    <svg viewBox="0 0 120 80" className={className} style={style} fill="none" aria-hidden>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        {/* far wing */}
        <motion.path
          d="M60 44 L84 10 L74 46 Z"
          style={{ fill: tone(18), originX: "60px", originY: "44px", transformBox: "view-box" }}
          animate={wing}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
        />
        {/* body */}
        <path d="M30 50 L60 40 L90 50 L60 58 Z" style={{ fill: CARD }} />
        {/* tail */}
        <path d="M36 49 L8 30 L44 46 Z" style={{ fill: CARD }} />
        {/* neck + head */}
        <path d="M84 49 L106 20 L98 46 Z" style={{ fill: CARD }} />
        <path d="M106 20 L116 25 L103 26 Z" style={{ fill: accent }} />
        {/* near wing */}
        <motion.path
          d="M48 46 L36 4 L68 42 Z"
          style={{ fill: CARD, originX: "56px", originY: "44px", transformBox: "view-box" }}
          animate={wing}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <path d="M48 46 L36 4" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Hero landscape layers (viewBox 1440 × 900)                         */
/* ------------------------------------------------------------------ */
const VB = "0 0 1440 900";

export function SunLayer() {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full" aria-hidden>
      <circle cx="1060" cy="330" r="150" style={{ fill: "var(--shu)" }} />
      {/* sun rays as thin rings */}
      {[190, 232, 280].map((r, i) => (
        <circle key={r} cx="1060" cy="330" r={r} fill="none" stroke="var(--shu)" strokeOpacity={0.22 - i * 0.06} strokeWidth="1.2" strokeDasharray={i === 1 ? "2 10" : undefined} />
      ))}
    </svg>
  );
}

export function FarMountains() {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full" aria-hidden>
      <path
        d="M0 900 L0 712 L120 652 L210 700 L330 628 L450 690 L560 646 L680 706 L760 664 L1010 470 Q1040 446 1070 470 L1250 640 L1340 604 L1440 650 L1440 900 Z"
        style={{ fill: tone(10) }}
      />
      {/* snow cap */}
      <path
        d="M1010 470 Q1040 446 1070 470 L1112 510 L1094 505 L1078 524 L1060 505 L1044 527 L1028 505 L1012 520 L996 503 L979 495 Z"
        style={{ fill: "var(--snow)" }}
      />
    </svg>
  );
}

export function MidHills() {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full" aria-hidden>
      <path
        d="M0 900 L0 772 C 160 716, 300 736, 420 762 S 680 704, 820 744 S 1080 800, 1220 732 S 1400 712, 1440 730 L1440 900 Z"
        style={{ fill: tone(17) }}
      />
      {/* pine trees */}
      {[
        [880, 748, 1],
        [912, 756, 0.8],
        [1180, 742, 1.1],
        [1214, 738, 0.85],
        [1246, 734, 0.7],
        [520, 752, 0.9],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0 -64 L-16 -30 L-8 -30 L-22 0 L22 0 L8 -30 L16 -30 Z M-2 0 h4 v10 h-4 z"
          style={{ fill: tone(30) }}
        />
      ))}
    </svg>
  );
}

/**
 * Japanese "kumo" cloud: scalloped puffs, each with a spiral curl, sitting on a
 * ribbon tail that trails off to one side. Each cloud sways at its own pace.
 */
type Puff = [cx: number, cy: number, r: number];
const PUFFS: Puff[] = [
  [36, 4, 20],
  [150, 6, 19],
  [116, -10, 27],
  [74, -14, 31],
];

function curl([cx, cy, r]: Puff) {
  // An even spiral: starts at the lower left of the puff and winds inward
  // 1.6 turns, the radius shrinking steadily, so every puff gets the same curl.
  const steps = 40;
  const turns = 1.6;
  const start = Math.PI * 0.85;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = start + t * turns * Math.PI * 2;
    const rad = r * (0.56 - 0.44 * t);
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + r * 0.12 + Math.sin(ang) * rad).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

function Cloud({
  x,
  y,
  s = 1,
  flip = false,
  sway = 9,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  sway?: number;
  delay?: number;
}) {
  const line = "var(--cloud-line)";
  const fill = { fill: "var(--cloud)" };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="cloud-sway" style={{ animationDuration: `${sway}s`, animationDelay: `${-delay}s` }}>
        {/* Union silhouette: stroke pass underneath, fill pass on top, so the
            puffs and ribbon read as one shape with no internal seams. */}
        {(["stroke", "fill"] as const).map((pass) => (
          <g
            key={pass}
            style={fill}
            stroke={pass === "stroke" ? line : "none"}
            strokeWidth={pass === "stroke" ? 3.2 : 0}
            strokeLinejoin="round"
          >
            <path d="M-34 28 a 9 9 0 0 1 0 -18 H 164 a 9 9 0 0 1 0 18 Z" />
            {PUFFS.map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} />
            ))}
            {/* fills the small V-gaps where neighbouring puffs meet the ribbon */}
            {pass === "fill" && <rect x="24" y="0" width="128" height="14" />}
          </g>
        ))}
        {/* tail curl + stitched seam line */}
        <path d="M-34 23.5 a 4.5 4.5 0 1 1 4.5 -4.5" fill="none" stroke={line} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-16 19 H 154" stroke={line} strokeWidth="1.2" strokeDasharray="1 6" strokeLinecap="round" />
        {/* spiral curls */}
        {PUFFS.map((p, i) => (
          <path key={i} d={curl(p)} fill="none" stroke={line} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
    </g>
  );
}

/** Kasumi: the long, soft mist bands of ukiyo-e prints. */
function Mist({ x, y, w, h, sway = 14 }: { x: number; y: number; w: number; h: number; sway?: number }) {
  return (
    <g className="cloud-sway" style={{ animationDuration: `${sway}s` }}>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} style={{ fill: "var(--mist)" }} />
      <rect x={x + h} y={y + h * 0.35} width={w - h * 2} height="1.2" style={{ fill: tone(24) }} />
    </g>
  );
}

export function CloudLayer() {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full" aria-hidden>
      <Mist x={720} y={598} w={620} h={22} sway={16} />
      <Mist x={980} y={668} w={520} h={16} sway={12} />
      <Mist x={-40} y={690} w={460} h={16} sway={18} />
      <Cloud x={900} y={430} s={1.15} sway={10} />
      <Cloud x={1360} y={530} s={0.8} flip sway={8} delay={3} />
      <Cloud x={700} y={650} s={0.72} sway={12} delay={6} />
    </svg>
  );
}

export function WaveLayer() {
  // seigaiha wave pattern band with a scalloped top edge
  let edge = "M0 900 L0 840";
  for (let x = 0; x < 1440; x += 80) edge += ` Q ${x + 40} 806 ${x + 80} 840`;
  edge += " L1440 900 Z";
  return (
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full" aria-hidden>
      <defs>
        <pattern id="seigaiha" width="80" height="40" patternUnits="userSpaceOnUse">
          {[
            [0, 0],
            [80, 0],
            [40, 20],
            [0, 40],
            [80, 40],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              {[38, 29, 20, 11].map((r) => (
                <circle key={r} cx={cx} cy={cy} r={r} style={{ fill: "var(--paper-2)" }} stroke={tone(28)} strokeWidth="1.3" />
              ))}
            </g>
          ))}
        </pattern>
      </defs>
      <path d={edge} fill="url(#seigaiha)" stroke={tone(40)} strokeWidth="1.5" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Project spot illustrations (viewBox 160 × 160)                     */
/* ------------------------------------------------------------------ */
function Spot({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} fill="none" aria-hidden>
      <g stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

/** MusubiFlow — a mizuhiki knot tying chat, call and mail together. */
export function KnotArt({ accent, className }: { accent: string; className?: string }) {
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      <path d="M38 96 C 20 60, 70 36, 80 72 C 90 36, 140 60, 122 96 C 108 124, 64 118, 80 72 C 96 118, 52 124, 38 96 Z" stroke={accent} strokeWidth="5" />
      <path d="M80 72 C 74 92, 66 108, 54 128 M80 72 C 86 92, 94 108, 106 128" stroke={accent} strokeWidth="5" />
      {/* channel icons on the loops */}
      <rect x="22" y="30" width="30" height="22" rx="7" style={{ fill: CARD }} />
      <path d="M30 52 l-4 8 l10 -8" style={{ fill: CARD }} />
      <path d="M116 30 c 6 -6 16 4 10 10 l-4 4 c 4 8 8 12 16 16 l4 -4 c 6 -6 16 4 10 10" />
      <rect x="64" y="128" width="32" height="22" rx="3" style={{ fill: CARD }} />
      <path d="M64 130 l16 11 l16 -11" />
    </Spot>
  );
}

/** NANAHACHI — a hanging Edison bulb over a coffee cup and a guitar neck. */
export function VenueArt({ accent, className }: { accent: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      <path d="M58 0 V34" />
      <path d="M50 34 h16 v8 h-16 z" style={{ fill: INK }} />
      <motion.circle
        cx="58" cy="60" r="18"
        style={{ fill: accent }}
        strokeWidth="2.2"
        animate={reduce ? undefined : { opacity: [1, 0.75, 1] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <path d="M52 50 c 2 8 10 8 12 0 M58 56 v12" stroke={CARD} strokeWidth="1.6" />
      <circle cx="58" cy="60" r="30" stroke={accent} strokeOpacity="0.35" strokeDasharray="2 6" />
      {/* cup */}
      <path d="M40 104 h40 v16 a14 14 0 0 1 -14 14 h-12 a14 14 0 0 1 -14 -14 z" style={{ fill: CARD }} />
      <path d="M80 108 a8 8 0 0 1 0 16" />
      <path d="M50 96 c -4 -6 4 -8 0 -14 M62 96 c -4 -6 4 -8 0 -14" strokeOpacity="0.5" />
      {/* guitar neck */}
      <path d="M104 40 l24 -24 l8 8 l-24 24" style={{ fill: CARD }} />
      <path d="M112 48 l-6 70 a14 14 0 1 0 22 2 a10 10 0 1 0 -4 -22 l-12 -50" style={{ fill: accent }} />
      <circle cx="116" cy="112" r="5" style={{ fill: CARD }} />
    </Spot>
  );
}

/** PracticeNihongo — stacked flashcards with kana and kanji. */
export function CardsArt({ accent, className }: { accent: string; className?: string }) {
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      <g transform="rotate(-14 70 84)">
        <rect x="30" y="44" width="62" height="80" rx="8" style={{ fill: "var(--paper-2)" }} />
        <text x="61" y="98" textAnchor="middle" fontSize="34" style={{ fill: INK, fontFamily: "var(--font-jp)" }} stroke="none">あ</text>
      </g>
      <g transform="rotate(10 96 80)">
        <rect x="66" y="36" width="62" height="80" rx="8" style={{ fill: CARD }} />
        <text x="97" y="90" textAnchor="middle" fontSize="36" style={{ fill: accent, fontFamily: "var(--font-jp)", fontWeight: 700 }} stroke="none">語</text>
        <path d="M78 104 h38" strokeOpacity="0.35" />
      </g>
      <circle cx="126" cy="122" r="16" style={{ fill: accent }} stroke="none" />
      <path d="M118 122 l6 6 l10 -12" stroke={CARD} strokeWidth="3" />
    </Spot>
  );
}

/** Presswyn — an open paperback with trim / spine measurements. */
export function BookArt({ accent, className }: { accent: string; className?: string }) {
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      <path d="M22 50 L74 40 V120 L22 130 Z" style={{ fill: "var(--paper-2)" }} />
      <path d="M74 40 h12 v80 h-12 z" style={{ fill: accent }} />
      <path d="M86 40 L138 50 V130 L86 120 Z" style={{ fill: "#1c2230" }} />
      <circle cx="122" cy="62" r="9" style={{ fill: accent }} stroke="none" />
      <path d="M96 100 h30 M96 108 h20" stroke={CARD} strokeWidth="2" />
      <path d="M32 106 h30 M32 114 h22" strokeOpacity="0.4" />
      {/* dimension arrows */}
      <path d="M22 146 H138 M22 141 v10 M138 141 v10" stroke={accent} strokeWidth="1.6" />
      <path d="M72 28 h16 M72 24 v8 M88 24 v8" stroke={accent} strokeWidth="1.6" />
      <path d="M14 50 v80" strokeDasharray="3 4" strokeOpacity="0.5" />
    </Spot>
  );
}

export const spotArt = { flow: KnotArt, venue: VenueArt, quiz: CardsArt, cover: BookArt };

/* ------------------------------------------------------------------ */
/* About — desk scene                                                  */
/* ------------------------------------------------------------------ */
export function DeskArt({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 360 300" className={className} fill="none" aria-hidden>
      <g stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* window with sun */}
        <rect x="200" y="20" width="130" height="110" rx="6" style={{ fill: "var(--paper-2)" }} />
        <circle cx="270" cy="92" r="26" style={{ fill: "var(--shu)" }} stroke="none" />
        <path d="M200 112 L236 86 L262 104 L296 72 L330 100 V130 H200 Z" style={{ fill: tone(18) }} strokeWidth="0" />
        <path d="M265 20 V130 M200 75 H330" strokeOpacity="0.5" />
        {/* lamp */}
        <path d="M44 240 h40 M64 240 V150 L104 112" />
        <path d="M92 100 l34 14 l-16 22 z" style={{ fill: "var(--shu)" }} />
        <path d="M112 132 l20 46" stroke="var(--shu)" strokeOpacity="0.4" strokeDasharray="2 6" />
        {/* laptop */}
        <path d="M120 160 h120 v76 h-120 z" style={{ fill: CARD }} />
        <path d="M104 240 h152 l-10 14 h-132 z" style={{ fill: tone(14) }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.path
            key={i}
            d={`M${134 + (i % 3) * 8} ${178 + i * 9} h${[50, 70, 36, 60, 44, 26][i]}`}
            stroke={i % 2 ? "var(--shu)" : INK}
            strokeOpacity={i % 2 ? 1 : 0.55}
            strokeWidth="3"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: false, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.3 + i * 0.25 }}
          />
        ))}
        {/* tea cup */}
        <path d="M272 214 h40 v14 a16 16 0 0 1 -16 16 h-8 a16 16 0 0 1 -16 -16 z" style={{ fill: CARD }} />
        <path d="M268 244 h48" />
        {[0, 1].map((i) => (
          <motion.path
            key={i}
            d={`M${284 + i * 14} 206 c -6 -8 6 -12 0 -20 c -6 -8 6 -12 0 -20`}
            strokeOpacity="0.5"
            animate={reduce ? undefined : { pathLength: [0, 1, 1], opacity: [0, 1, 0], y: [4, -2, -8] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.9 }}
          />
        ))}
        {/* plant */}
        <path d="M18 254 h44 l-6 30 h-32 z" style={{ fill: "var(--shu)" }} />
        <path d="M40 254 C 40 220, 20 214, 10 200 M40 254 C 40 214, 58 206, 66 190 M40 254 V196" />
        <path d="M10 200 c 10 0 18 8 16 16 c -10 0 -16 -8 -16 -16 Z M66 190 c -2 10 -10 16 -18 14 c 2 -10 10 -14 18 -14 Z M40 196 c -8 -6 -6 -18 0 -22 c 6 4 8 16 0 22 Z" style={{ fill: tone(30) }} />
        {/* desk */}
        <path d="M0 284 H360" strokeWidth="3" />
      </g>
    </svg>
  );
}
