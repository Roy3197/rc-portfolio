"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { capabilities } from "@/data/site";
import Reveal from "./Reveal";
import { ToolLogo, brandColor, toolIcons } from "./icons";

/**
 * A 3D ring of solid skill "blocks" orbiting a lacquered sphere.
 * Each block is an extruded rounded rectangle (front, back, four walls and
 * four curved corners built from strips), so it has
 * thickness and its back face reads correctly instead of showing mirrored text.
 * The ring spins on its own (CSS) and scroll adds extra rotation and tilt.
 */
const mix = (a: string, b: string, pct: number) => `color-mix(in oklab, ${a}, ${b} ${pct}%)`;

const FACE = "absolute [backface-visibility:hidden]";

/** Corner radius of the blocks, and how many strips approximate each rounded corner. */
const R = 9;
const CORNER_SEGMENTS = 4;
// chord length of one strip, plus a little overlap so no hairline gaps show
const SEG_LEN = 2 * R * Math.sin(Math.PI / (4 * CORNER_SEGMENTS)) + 0.8;
// [x sign, y sign, start angle] for each corner (screen coords, y points down)
const CORNERS: [number, number, number][] = [
  [1, -1, -90], // top-right
  [1, 1, 0], // bottom-right
  [-1, 1, 90], // bottom-left
  [-1, -1, 180], // top-left
];

/**
 * Wall shade by outward direction: lit from above, so the top is lightest,
 * the sides mid-dark and the underside darkest. Corners blend between them.
 */
function wallColor(theta: number) {
  const up = -Math.sin((theta * Math.PI) / 180); // 1 = facing up, -1 = facing down
  if (up >= 0) {
    return `color-mix(in oklab, ${mix("var(--card)", "white", 14)}, ${mix("var(--card)", "black", 30)} ${Math.round((1 - up) * 100)}%)`;
  }
  return `color-mix(in oklab, ${mix("var(--card)", "black", 45)}, ${mix("var(--card)", "black", 30)} ${Math.round((1 + up) * 100)}%)`;
}

function SkillBlock({ label, index, angle }: { label: string; index: number; angle: number }) {
  const num = String(index + 1).padStart(2, "0");
  const half = (v: string) => `calc(var(${v}) / 2)`;
  const faceBox: CSSProperties = {
    width: "var(--cw)",
    height: "var(--ch)",
    left: `calc(var(--cw) / -2)`,
    top: `calc(var(--ch) / -2)`,
  };
  const icon = toolIcons[label];
  const brand = icon ? brandColor(icon) : null;
  // Front face: logo in its brand colour (softened toward the ink tone).
  // Back face: plain ink, so colour "lights up" as a block swings to the front.
  const content = (front: boolean) => (
    <>
      <span className="absolute left-2 top-1.5 font-mono text-[9px] tracking-wider text-shu/80">{num}</span>
      {icon && (
        <span
          className="mr-[0.45em] grid shrink-0 place-items-center"
          style={{ color: front && brand ? mix(brand, "var(--ink)", 18) : "currentColor" }}
        >
          <ToolLogo name={label} size="1.05em" tinted={front} />
        </span>
      )}
      <span className="truncate">{label}</span>
    </>
  );
  const faceText =
    "flex items-center justify-center rounded-[9px] px-3 text-center font-display text-[clamp(0.85rem,1.7vw,1.6rem)] leading-tight";

  return (
    <div
      className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
      style={{ transform: `rotateY(${angle}deg) translateZ(var(--r))` }}
    >
      {/* front */}
      <div
        className={`${FACE} ${faceText} border border-white/10 text-ink`}
        style={{
          ...faceBox,
          transform: `translateZ(${half("--t")})`,
          background: `linear-gradient(160deg, ${mix("var(--card)", "white", 10)}, var(--card) 55%, ${mix("var(--card)", "black", 12)})`,
          // soft bevel so the square face still reads as a softened tile
          boxShadow:
            "inset 0 1px 0 rgb(255 255 255 / 0.16), inset 1px 0 0 rgb(255 255 255 / 0.06), inset 0 -2px 3px rgb(0 0 0 / 0.25), inset -1px 0 0 rgb(0 0 0 / 0.2)",
        }}
      >
        {content(true)}
      </div>
      {/* back — readable from behind, slightly dimmer */}
      <div
        className={`${FACE} ${faceText} border border-white/5 text-muted`}
        style={{
          ...faceBox,
          transform: `rotateY(180deg) translateZ(${half("--t")})`,
          background: `linear-gradient(160deg, ${mix("var(--card)", "black", 8)}, ${mix("var(--card)", "black", 22)})`,
        }}
      >
        {content(false)}
      </div>
      {/* ---- Walls of an extruded rounded rectangle ----
          Straight walls are shortened by the corner radius; each corner is a
          quarter-cylinder built from thin strips, so the sides follow the
          rounded faces exactly and nothing pokes out at any viewing angle. */}
      {/* top wall */}
      <div
        className={FACE}
        style={{
          width: `calc(var(--cw) - ${2 * R}px + 1px)`,
          height: "calc(var(--t) + 1px)",
          left: `calc((var(--cw) - ${2 * R}px + 1px) / -2)`,
          top: `calc((var(--t) + 1px) / -2)`,
          transform: `rotateX(90deg) translateZ(${half("--ch")})`,
          background: wallColor(-90),
        }}
      />
      {/* bottom wall */}
      <div
        className={FACE}
        style={{
          width: `calc(var(--cw) - ${2 * R}px + 1px)`,
          height: "calc(var(--t) + 1px)",
          left: `calc((var(--cw) - ${2 * R}px + 1px) / -2)`,
          top: `calc((var(--t) + 1px) / -2)`,
          transform: `rotateX(-90deg) translateZ(${half("--ch")})`,
          background: wallColor(90),
        }}
      />
      {/* left + right walls, with a thin vermilion inlay */}
      {[-90, 90].map((deg) => (
        <div
          key={deg}
          className={FACE}
          style={{
            width: "calc(var(--t) + 1px)",
            height: `calc(var(--ch) - ${2 * R}px + 1px)`,
            left: `calc((var(--t) + 1px) / -2)`,
            top: `calc((var(--ch) - ${2 * R}px + 1px) / -2)`,
            transform: `rotateY(${deg}deg) translateZ(${half("--cw")})`,
            background: `linear-gradient(90deg, ${wallColor(0)} 0 42%, var(--shu) 42% 58%, ${wallColor(0)} 58%)`,
          }}
        />
      ))}
      {/* rounded corners: CORNER_SEGMENTS strips per corner */}
      {CORNERS.map(([sx, sy, start]) =>
        Array.from({ length: CORNER_SEGMENTS }, (_, k) => {
          const theta = start + (k + 0.5) * (90 / CORNER_SEGMENTS); // screen angle, y down
          const rad = (theta * Math.PI) / 180;
          const dist = R * Math.cos(Math.PI / (4 * CORNER_SEGMENTS)); // chord midpoint
          const cx = `calc(${sx} * (var(--cw) / 2 - ${R}px) + ${(Math.cos(rad) * dist).toFixed(3)}px)`;
          const cy = `calc(${sy} * (var(--ch) / 2 - ${R}px) + ${(Math.sin(rad) * dist).toFixed(3)}px)`;
          return (
            <div
              key={`${start}-${k}`}
              className={FACE}
              style={{
                width: `${SEG_LEN}px`,
                height: "calc(var(--t) + 1px)",
                left: `${-SEG_LEN / 2}px`,
                top: `calc((var(--t) + 1px) / -2)`,
                // rotateX(90) stands the strip up along z; rotateZ aims its outward normal at theta
                transform: `translate3d(${cx}, ${cy}, 0) rotateZ(${theta + 90}deg) rotateX(90deg)`,
                background: wallColor(theta),
              }}
            />
          );
        }),
      )}
    </div>
  );
}

/** Flat version of a block's front face, for the phone layout. */
function SkillTile({ label, index }: { label: string; index: number }) {
  const icon = toolIcons[label];
  const brand = icon ? brandColor(icon) : null;
  return (
    <div
      className="relative flex h-14 items-center gap-2.5 rounded-[10px] border border-white/10 pl-4 pr-3 font-display text-lg leading-tight text-ink"
      style={{
        background: `linear-gradient(160deg, ${mix("var(--card)", "white", 10)}, var(--card) 55%, ${mix("var(--card)", "black", 12)})`,
        boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.16), inset 0 -2px 3px rgb(0 0 0 / 0.25), 3px 0 0 var(--shu)`,
      }}
    >
      <span className="absolute right-2 top-1 font-mono text-[9px] tracking-wider text-shu/80">
        {String(index + 1).padStart(2, "0")}
      </span>
      {icon && (
        <span className="grid shrink-0 place-items-center" style={{ color: brand ? mix(brand, "var(--ink)", 18) : undefined }}>
          <ToolLogo name={label} size="1.1em" tinted />
        </span>
      )}
      <span className="truncate">{label}</span>
    </div>
  );
}

function Sphere() {
  return (
    <div aria-hidden className="absolute grid size-[clamp(110px,19vw,230px)] place-items-center [transform:translateZ(0px)]">
      {/* soft contact shadow under the sphere */}
      <div className="absolute left-1/2 top-[96%] h-[16%] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-xl" />
      {/* glow */}
      <div
        className="absolute inset-[-30%] rounded-full opacity-60 blur-2xl"
        style={{ background: "radial-gradient(closest-side, var(--shu), transparent)" }}
      />
      {/* the lacquered ball */}
      <div
        className="relative size-full overflow-hidden rounded-full"
        style={{
          background: [
            // specular highlight
            "radial-gradient(circle at 32% 26%, rgb(255 255 255 / 0.85) 0, rgb(255 255 255 / 0.25) 9%, transparent 20%)",
            // reflected light along the lower rim
            `radial-gradient(circle at 70% 88%, ${mix("var(--shu)", "white", 30)} 0, transparent 26%)`,
            // body: lit top-left, falling into shadow bottom-right
            `radial-gradient(circle at 36% 30%, ${mix("var(--shu)", "white", 22)} 0%, var(--shu) 34%, ${mix("var(--shu)", "black", 42)} 74%, ${mix("var(--shu)", "black", 68)} 100%)`,
          ].join(", "),
          boxShadow: "inset -10px -16px 36px rgb(0 0 0 / 0.35), inset 6px 8px 18px rgb(255 255 255 / 0.12)",
        }}
      >
        {/* embossed kanji, shaded to sit on the curved surface */}
        <span
          className="absolute inset-0 grid place-items-center font-jp text-[clamp(3.2rem,9.5vw,8.6rem)] font-bold leading-none"
          style={{
            background: "linear-gradient(150deg, rgb(255 248 236), rgb(255 226 200) 45%, rgb(214 150 120))",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(1px 2px 0 rgb(0 0 0 / 0.25)) drop-shadow(-1px -1px 0 rgb(255 255 255 / 0.15))",
            transform: "scale(1.02, 0.98)",
          }}
        >
          結
        </span>
        {/* a second, faint highlight sweeping over the glyph */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ background: "radial-gradient(circle at 30% 24%, rgb(255 255 255 / 0.35), transparent 32%)" }}
        />
      </div>
    </div>
  );
}

export default function SkillRing() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20 });
  const rotY = useTransform(p, [0, 1], [reduce ? 0 : 140, reduce ? 0 : -140]);
  const rotX = useTransform(p, [0, 0.5, 1], [reduce ? -12 : -26, -12, reduce ? -12 : 6]);

  const n = capabilities.length;
  const step = 360 / n;

  return (
    <section ref={ref} className="relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
            <span className="inline-block h-px w-10 bg-shu" /> Toolkit
          </p>
          <h2 className="mt-6 max-w-2xl font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98] tracking-[-0.02em]">
            The tools I tie <span className="italic text-shu">together.</span>
          </h2>
        </Reveal>
      </div>

      {/* Phones: the ring is too wide to read and ~300 3D faces is heavy for a
          mobile GPU, so show the sphere above a simple grid of tool tiles. */}
      <div className="mt-14 px-4 md:hidden">
        <Reveal className="relative mx-auto grid size-[110px] place-items-center">
          <Sphere />
        </Reveal>
        <ul className="mx-auto mt-14 grid max-w-md grid-cols-2 gap-2.5">
          {capabilities.map((c, i) => (
            <li key={c} className="odd:last:col-span-2">
              <Reveal delay={(i % 2) * 0.06} y={16}>
                <SkillTile label={c} index={i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="relative mx-auto mt-6 hidden h-[clamp(340px,54vw,580px)] place-items-center [perspective:1100px] [transform-style:preserve-3d] md:grid"
        style={
          {
            "--r": "clamp(200px, 34vw, 470px)",
            "--cw": "clamp(96px, 14vw, 190px)",
            "--ch": "clamp(42px, 6vw, 72px)",
            "--t": "clamp(10px, 1.3vw, 18px)",
          } as CSSProperties
        }
      >
        <Sphere />

        <motion.div className="relative [transform-style:preserve-3d]" style={{ rotateX: rotX, rotateY: rotY }}>
          <div className="relative [transform-style:preserve-3d] max-md:[transform:rotateX(-16deg)]">
            <div className="ring-spin relative [transform-style:preserve-3d]">
              {capabilities.map((c, i) => (
                <SkillBlock key={c} label={c} index={i} angle={i * step} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
