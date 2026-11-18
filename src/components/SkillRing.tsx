"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { capabilities } from "@/data/site";
import Reveal from "./Reveal";
import { ToolLogo, brandColor, toolIcons } from "./icons";

/**
 * A 3D ring of solid skill "blocks" orbiting a lacquered sphere.
 * Each block is a real CSS box (front, back and four edge faces), so it has
 * thickness and its back face reads correctly instead of showing mirrored text.
 * The ring spins on its own (CSS) and scroll adds extra rotation and tilt.
 */
const mix = (a: string, b: string, pct: number) => `color-mix(in oklab, ${a}, ${b} ${pct}%)`;

const FACE = "absolute [backface-visibility:hidden]";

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
    "flex items-center justify-center rounded-[6px] px-3 text-center font-display text-[clamp(0.85rem,1.7vw,1.6rem)] leading-tight";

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
          boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.14)",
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
      {/* top edge */}
      <div
        className={FACE}
        style={{
          width: "var(--cw)",
          height: "var(--t)",
          left: `calc(var(--cw) / -2)`,
          top: `calc(var(--t) / -2)`,
          transform: `rotateX(90deg) translateZ(${half("--ch")})`,
          background: mix("var(--card)", "white", 14),
        }}
      />
      {/* bottom edge */}
      <div
        className={FACE}
        style={{
          width: "var(--cw)",
          height: "var(--t)",
          left: `calc(var(--cw) / -2)`,
          top: `calc(var(--t) / -2)`,
          transform: `rotateX(-90deg) translateZ(${half("--ch")})`,
          background: mix("var(--card)", "black", 45),
        }}
      />
      {/* left + right edges, with a thin vermilion inlay */}
      {[-90, 90].map((deg) => (
        <div
          key={deg}
          className={FACE}
          style={{
            width: "var(--t)",
            height: "var(--ch)",
            left: `calc(var(--t) / -2)`,
            top: `calc(var(--ch) / -2)`,
            transform: `rotateY(${deg}deg) translateZ(${half("--cw")})`,
            background: `linear-gradient(90deg, ${mix("var(--card)", "black", 30)} 0 42%, var(--shu) 42% 58%, ${mix("var(--card)", "black", 30)} 58%)`,
          }}
        />
      ))}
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

      <div
        className="relative mx-auto mt-6 grid h-[clamp(340px,54vw,580px)] place-items-center [perspective:1100px] [transform-style:preserve-3d]"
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
