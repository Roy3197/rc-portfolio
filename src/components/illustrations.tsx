"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import { Headset, Mail, MessageCircleMore, Phone } from "lucide-react";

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
/* Hero paper-cut diorama layers (viewBox 1440 × 900)                 */
/* Every colour comes from time-of-day tokens (see lib/sky.ts).       */
/* ------------------------------------------------------------------ */
const VB = "0 0 1440 900";
const EDGE = { stroke: "var(--edge)", strokeWidth: 1.6, strokeLinejoin: "round" as const };
const darker = (v: string, pct = 22) => `color-mix(in oklab, var(${v}), black ${pct}%)`;

function Scene({ children }: { children: React.ReactNode }) {
  return (
    // overflow visible: the sun glow extends past the viewBox and must not be clipped into a hard edge
    <svg viewBox={VB} preserveAspectRatio="xMaxYMax slice" className="size-full overflow-visible" aria-hidden>
      {children}
    </svg>
  );
}

export function SunLayer() {
  return (
    <Scene>
      <defs>
        <radialGradient id="sun-glow">
          <stop offset="0.55" stopColor="var(--sun)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="1060" cy="330" r="290" fill="url(#sun-glow)" />
      <circle cx="1060" cy="330" r="150" style={{ fill: "var(--sun)" }} />
      {[190, 232].map((r, i) => (
        <circle key={r} cx="1060" cy="330" r={r} fill="none" stroke="var(--sun)" strokeOpacity={0.3 - i * 0.12} strokeWidth="1.2" strokeDasharray={i ? "2 10" : undefined} />
      ))}
    </Scene>
  );
}

export function FarRange() {
  return (
    <Scene>
      <path
        d="M0 900 L0 640 C 80 610, 140 560, 220 590 S 360 520, 440 560 S 560 600, 640 572 S 820 604, 900 566 S 1120 604, 1220 566 S 1360 524, 1440 560 L1440 900 Z"
        style={{ fill: "var(--l-far)" }}
        {...EDGE}
      />
    </Scene>
  );
}

export function FujiLayer() {
  return (
    <Scene>
      <path d="M600 900 L1010 470 Q1040 446 1070 470 L1480 900 Z" style={{ fill: "var(--l-fuji)" }} {...EDGE} />
      {/* snow cap */}
      <path
        d="M1010 470 Q1040 446 1070 470 L1116 518 L1098 512 L1080 534 L1062 512 L1046 538 L1028 512 L1010 528 L994 508 L972 502 Z"
        style={{ fill: "var(--snow)" }}
        {...EDGE}
      />
      {/* ridge folds */}
      <path d="M1040 452 L1020 560 M1062 470 L1092 600 M1018 474 L960 620" fill="none" stroke="var(--edge)" strokeWidth="1.2" />
    </Scene>
  );
}

function Pine({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -70 L-12 -46 L-6 -46 L-20 -24 L-11 -24 L-26 0 L26 0 L11 -24 L20 -24 L6 -46 L12 -46 Z M-3 0 h6 v12 h-6 z"
      style={{ fill }}
      {...EDGE}
    />
  );
}

/** Five-storey pagoda silhouette. */
function Pagoda({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  let cy = 0;
  const parts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const w = 46 - i * 6;
    const rw = w + 30;
    const bodyH = 13;
    parts.push(`M${-w / 2 + 6} ${cy} h${w - 12} v${-bodyH} h${-(w - 12)} Z`);
    cy -= bodyH;
    // roof with upturned eaves
    parts.push(
      `M${-rw / 2} ${cy - 4} Q${-rw / 4} ${cy + 1} ${-w / 2} ${cy - 7} H${w / 2} Q${rw / 4} ${cy + 1} ${rw / 2} ${cy - 4} L${w / 2 - 4} ${cy - 11} H${-w / 2 + 4} Z`,
    );
    cy -= 11;
  }
  parts.push(`M-1.5 ${cy} v-30 h3 v30 Z`);
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={parts.join(" ")} style={{ fill: darker("--l-mid", 38) }} {...EDGE} />;
}

/** Vermilion torii gate. */
function Torii({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ fill: "var(--shu)" }} stroke="var(--edge)" strokeWidth="1.2">
      <path d="M-40 -62 Q0 -56 40 -62 L44 -70 Q0 -62 -44 -70 Z" style={{ fill: darker("--shu", 45) }} />
      <path d="M-38 -60 H38 V-54 H-38 Z" />
      <path d="M-32 -42 H32 V-37 H-32 Z" />
      <path d="M-26 -54 h7 V0 h-7 Z M19 -54 h7 V0 h-7 Z" />
      <path d="M-3 -54 h6 v12 h-6 Z" />
    </g>
  );
}

export function MidRange() {
  const pine = darker("--l-mid", 28);
  return (
    <Scene>
      <path
        d="M0 900 L0 742 C 120 702, 220 692, 330 718 S 520 762, 640 732 S 840 662, 980 692 S 1180 742, 1300 702 S 1420 682, 1440 692 L1440 900 Z"
        style={{ fill: "var(--l-mid)" }}
        {...EDGE}
      />
      <Pagoda x={1168} y={724} s={1.05} />
      <Pine x={1112} y={732} s={0.8} fill={pine} />
      <Pine x={1220} y={718} s={0.9} fill={pine} />
      <Pine x={860} y={690} s={0.75} fill={pine} />
      <Pine x={740} y={706} s={0.8} fill={pine} />
    </Scene>
  );
}

export function HillLayer() {
  const pine = darker("--l-hill", 30);
  return (
    <Scene>
      <path
        d="M0 900 L0 802 C 140 772, 260 762, 400 792 S 640 832, 760 802 S 980 760, 1120 790 S 1340 820, 1440 792 L1440 900 Z"
        style={{ fill: "var(--l-hill)" }}
        {...EDGE}
      />
      <Torii x={1310} y={808} s={0.95} />
      <Pine x={940} y={790} s={1.1} fill={pine} />
      <Pine x={985} y={796} s={0.85} fill={pine} />
      <Pine x={700} y={806} s={0.9} fill={pine} />
    </Scene>
  );
}

export function WaveLayer() {
  let edge = "M0 900 L0 852";
  for (let x = 0; x < 1440; x += 80) edge += ` Q ${x + 40} 818 ${x + 80} 852`;
  edge += " L1440 900 Z";
  return (
    <Scene>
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
                <circle key={r} cx={cx} cy={cy} r={r} style={{ fill: "var(--l-wave)", stroke: "var(--wave-line)" }} strokeWidth="1.4" />
              ))}
            </g>
          ))}
        </pattern>
      </defs>
      <path d={edge} fill="url(#seigaiha)" {...EDGE} />
    </Scene>
  );
}

/** Foreground pine bough framing the top-right corner (nearest layer). */
export function PineBough({ className }: { className?: string }) {
  const clusters: [number, number, number, number][] = [
    [470, 92, 64, 3.6],
    [380, 150, 58, 3.3],
    [290, 214, 52, 3.0],
    [210, 250, 44, 2.9],
    [420, 210, 46, 2.4],
    [520, 196, 50, 2.2],
    [330, 104, 40, 4.1],
  ];
  const needles = (cx: number, cy: number, r: number, dir: number) => {
    let d = "";
    for (let k = -7; k <= 7; k++) {
      const a = dir + k * 0.16;
      const len = r * (0.75 + 0.25 * Math.cos(k * 0.9));
      const tx = cx + Math.cos(a) * len;
      const ty = cy + Math.sin(a) * len;
      const nx = Math.cos(a + Math.PI / 2) * 3.2;
      const ny = Math.sin(a + Math.PI / 2) * 3.2;
      d += `M${(cx + nx).toFixed(1)} ${(cy + ny).toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(cx - nx).toFixed(1)} ${(cy - ny).toFixed(1)} Z `;
    }
    return d;
  };
  return (
    <svg viewBox="0 0 600 340" className={className} aria-hidden>
      <g style={{ fill: darker("--l-near", 35) }} stroke="var(--edge)" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M640 -10 C 560 40, 500 70, 440 120 S 300 210, 200 252 L 196 244 C 290 200, 400 120, 470 66 S 580 -6, 610 -40 Z" />
        <path d="M470 120 C 450 150, 430 190, 420 214 L 414 210 C 426 182, 444 146, 462 116 Z" />
        <path d="M520 90 C 530 130, 528 170, 520 198 L 514 196 C 522 168, 522 132, 512 94 Z" />
        {clusters.map(([cx, cy, r, dir], i) => (
          <path key={i} d={needles(cx, cy, r, dir)} />
        ))}
      </g>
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

/**
 * MusubiFlow: chat, phone and email channels each tied by a cord into one
 * support agent at the centre (musubi = to tie). Dots run along the cords
 * like conversations being routed to the agent.
 */
export function KnotArt({ accent, className }: { accent: string; className?: string }) {
  const reduce = useReducedMotion();
  const C = 80; // centre
  const ORBIT = 50; // distance of the channel badges from the centre
  const BADGE = 15;
  const HUB = 17;
  const channels = [
    { Icon: MessageCircleMore, angle: 210, label: "chat" },
    { Icon: Phone, angle: -30, label: "call" },
    { Icon: Mail, angle: 90, label: "mail" },
  ];
  const tint = `color-mix(in oklab, ${accent} 16%, var(--card))`;

  const cords = channels.map(({ angle }) => {
    const a = (angle * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const sx = C + ux * (ORBIT - BADGE - 1);
    const sy = C + uy * (ORBIT - BADGE - 1);
    // enter the hub slightly off-centre so the three cords swirl like a knot
    const ea = a + 0.55;
    const ex = C + Math.cos(ea) * (HUB + 6);
    const ey = C + Math.sin(ea) * (HUB + 6);
    const mx = (sx + ex) / 2 - uy * 9;
    const my = (sy + ey) / 2 + ux * 9;
    return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  });

  return (
    <Spot className={className}>
      <circle cx={C} cy={C} r="70" style={{ fill: CARD }} />
      {/* thread linking the channels */}
      <circle cx={C} cy={C} r={ORBIT} fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="2 5" />

      {/* cords from each channel into the agent */}
      {cords.map((d, i) => (
        <path key={i} d={d} stroke={accent} strokeWidth="3.4" fill="none" />
      ))}
      {/* the cord wrapped around the agent: the knot */}
      <circle cx={C} cy={C} r={HUB + 6} fill="none" stroke={accent} strokeWidth="3.4" />
      <circle cx={C} cy={C} r={HUB + 6} fill="none" stroke={CARD} strokeWidth="1" strokeDasharray="3 9" />

      {/* conversations travelling to the agent */}
      {!reduce &&
        cords.map((d, i) => (
          <circle key={i} r="2.6" fill={accent} stroke={CARD} strokeWidth="1">
            <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" path={d} />
          </circle>
        ))}

      {/* channel badges */}
      {channels.map(({ Icon, angle, label }) => {
        const a = (angle * Math.PI) / 180;
        const x = C + Math.cos(a) * ORBIT;
        const y = C + Math.sin(a) * ORBIT;
        return (
          <g key={label}>
            <circle cx={x} cy={y} r={BADGE} style={{ fill: tint }} stroke={accent} strokeWidth="2" />
            <Icon x={x - 8.5} y={y - 8.5} size={17} color={accent} strokeWidth={2.2} />
          </g>
        );
      })}

      {/* the agent */}
      <circle cx={C} cy={C} r={HUB} fill={accent} stroke="none" />
      <Headset x={C - 10} y={C - 10} size={20} color="#fff" strokeWidth={2.2} />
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

/** The ONE Beauty — the salon's oval standing mirror, with a twinkle of light. */
export function MirrorArt({ accent, className }: { accent: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      {/* stand */}
      <path d="M68 118 L56 146 M92 118 L104 146 M80 120 V146" />
      <path d="M50 146 h60" />
      {/* oval mirror in a gold frame */}
      <ellipse cx="80" cy="72" rx="28" ry="44" style={{ fill: accent }} stroke="none" />
      <ellipse cx="80" cy="72" rx="21" ry="36" style={{ fill: "var(--paper-2)" }} />
      {/* reflection streaks */}
      <path d="M68 52 l10 -10 M66 66 l20 -20" stroke={CARD} strokeWidth="3" />
      <circle cx="80" cy="25" r="4" style={{ fill: accent }} stroke="none" />
      {/* twinkle */}
      <motion.path
        d="M124 44 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3 z"
        style={{ fill: accent, originX: "124px", originY: "56px", transformBox: "view-box" }}
        stroke="none"
        animate={reduce ? undefined : { scale: [1, 0.6, 1], opacity: [1, 0.5, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <path d="M36 98 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" style={{ fill: accent }} stroke="none" opacity="0.6" />
    </Spot>
  );
}

/** Kotodama — a glowing kana sprite rising in front of a torii-red sun. */
export function SpellArt({ accent, className }: { accent: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <Spot className={className}>
      <circle cx="80" cy="80" r="70" style={{ fill: CARD }} />
      <circle cx="80" cy="66" r="40" style={{ fill: accent }} stroke="none" opacity="0.22" />
      {/* torii crossbeams */}
      <path d="M30 46 Q80 38 130 46" stroke={accent} strokeWidth="6" />
      <path d="M40 58 H120" stroke={accent} strokeWidth="4" />
      <path d="M52 46 V96 M108 46 V96" stroke={accent} strokeWidth="5" />
      {/* the sprite carrying a kana */}
      <motion.g
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="80" cy="100" r="30" stroke={accent} strokeOpacity="0.35" strokeDasharray="2 6" />
        <circle cx="80" cy="100" r="22" style={{ fill: accent }} stroke="none" />
        <text x="80" y="110" textAnchor="middle" fontSize="28" style={{ fill: "#fff", fontFamily: "var(--font-jp)", fontWeight: 700 }} stroke="none">
          あ
        </text>
      </motion.g>
      {/* drifting kana */}
      <text x="34" y="128" fontSize="13" style={{ fill: accent, fontFamily: "var(--font-jp)" }} stroke="none" opacity="0.55">い</text>
      <text x="120" y="132" fontSize="13" style={{ fill: accent, fontFamily: "var(--font-jp)" }} stroke="none" opacity="0.55">う</text>
    </Spot>
  );
}

export const spotArt = {
  flow: KnotArt,
  venue: VenueArt,
  quiz: CardsArt,
  cover: BookArt,
  salon: MirrorArt,
  spell: SpellArt,
};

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
        {/* light: a soft warm cone from the shade opening down to the desk,
            drawn before the laptop so the laptop sits inside the light */}
        <defs>
          <linearGradient id="lamp-light" gradientUnits="userSpaceOnUse" x1="118" y1="125" x2="205" y2="284">
            <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#ffb870" stopOpacity="0.18" />
            <stop offset="1" stopColor="#ffb870" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lamp-pool">
            <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <motion.g
          stroke="none"
          animate={reduce ? undefined : { opacity: [0.9, 1, 0.94, 1, 0.9] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M126 114 L110 136 L146 284 L274 284 Z" fill="url(#lamp-light)" />
          <ellipse cx="210" cy="283" rx="78" ry="9" fill="url(#lamp-pool)" />
        </motion.g>
        <path d="M92 100 l34 14 l-16 22 z" style={{ fill: "var(--shu)" }} />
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
