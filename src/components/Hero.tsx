"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { profile } from "@/data/site";
import { useIntroDone } from "@/lib/intro";
import { ArrowRight } from "lucide-react";
import { CloudLayer, Crane, FarRange, FujiLayer, HillLayer, MidRange, PineBough, SunLayer, WaveLayer } from "./illustrations";

const ease = [0.22, 1, 0.36, 1] as const;

const headline: { text: string; italic?: boolean }[][] = [
  [{ text: "I" }, { text: "build" }, { text: "products" }],
  [{ text: "that" }, { text: "connect", italic: true }],
  [{ text: "people," }, { text: "places" }],
  [{ text: "&" }, { text: "language.", italic: true }],
];

/**
 * One depth layer of the landscape. On scroll each layer moves and scales by
 * its own amount (near layers more than far ones), which reads as the camera
 * pushing forward into the scene. The pointer adds sideways parallax.
 */
function Layer({
  children,
  p,
  mx,
  my,
  from = 0,
  y,
  scale,
  depth,
  delay,
  reduce,
  className = "",
}: {
  children: ReactNode;
  p: MotionValue<number>;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  from?: number;
  y: number;
  scale: number;
  depth: number;
  delay: number;
  reduce: boolean;
  className?: string;
}) {
  const sy = useTransform(p, [0, 1], [reduce ? 0 : from, reduce ? 0 : y]);
  const ss = useTransform(p, [0, 1], [1, reduce ? 1 : scale]);
  const px = useTransform(mx, (v) => v * depth);
  const py = useTransform(my, (v) => v * depth * 0.5);
  const totalY = useTransform(() => sy.get() + py.get());
  const go = useIntroDone();
  return (
    <motion.div
      className="absolute inset-0"
      initial={reduce ? false : { opacity: 0, y: 70 }}
      animate={go ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 1.5, delay, ease }}
    >
      <motion.div className={`absolute inset-0 origin-bottom ${className}`} style={{ y: totalY, x: px, scale: ss }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const go = useIntroDone();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  // Pointer → whole-scene 3D tilt + per-layer parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 16 });
  const sy = useSpring(my, { stiffness: 50, damping: 16 });
  const sceneRotY = useTransform(sx, (v) => v * 7);
  const sceneRotX = useTransform(sy, (v) => v * -5);

  const textY = useTransform(p, [0, 1], [0, reduce ? 0 : -220]);
  const textOpacity = useTransform(p, [0, 0.5], [1, reduce ? 1 : 0]);
  // Animating a blur filter re-rasterises the whole text block every frame,
  // which stutters on phones; there the copy just fades and lifts.
  const blurOk = useRef(false);
  useEffect(() => {
    blurOk.current = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
  }, []);
  const textBlur = useTransform(p, (v) =>
    reduce || !blurOk.current ? "none" : `blur(${(Math.min(1, v / 0.5) * 6).toFixed(2)}px)`,
  );
  const cueOpacity = useTransform(p, [0, 0.12], [1, 0]);

  // Pine bough: the closest layer, so it moves the most
  const boughScrollY = useTransform(p, [0, 1], [0, reduce ? 0 : -260]);
  const boughMY = useTransform(sy, (v) => v * 40);
  const boughY = useTransform(() => boughScrollY.get() + boughMY.get());
  const boughX = useTransform(sx, (v) => v * 70);
  const boughS = useTransform(p, [0, 1], [1, reduce ? 1 : 1.35]);
  const boughR = useTransform(sx, (v) => v * -3);

  // Cranes fly across as you scroll
  const crane1X = useTransform(p, [0, 1], ["0vw", reduce ? "0vw" : "-70vw"]);
  const crane1Y = useTransform(p, [0, 1], ["0vh", reduce ? "0vh" : "-30vh"]);
  const crane2X = useTransform(p, [0, 1], ["0vw", reduce ? "0vw" : "-40vw"]);
  const crane2Y = useTransform(p, [0, 1], ["0vh", reduce ? "0vh" : "-55vh"]);
  const crane2S = useTransform(p, [0, 1], [1, reduce ? 1 : 2.4]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[150vh] md:h-[200vh]"
      onPointerMove={(e) => {
        if (reduce || e.pointerType === "touch") return;
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <div className="sticky top-0 h-svh overflow-hidden [perspective:1600px]">
        {/* ---------- 3D landscape scene ---------- */}
        <motion.div
          className="absolute inset-x-0 bottom-0 top-[62%] [transform-style:preserve-3d] md:inset-[-3%]"
          style={{ rotateY: sceneRotY, rotateX: sceneRotX }}
        >
          <Layer p={p} mx={sx} my={sy} from={140} y={-170} scale={1.04} depth={-8} delay={0.1} reduce={reduce}>
            <SunLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={70} scale={1.06} depth={6} delay={0.2} reduce={reduce} className="paper-layer">
            <FarRange />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={110} scale={1.12} depth={12} delay={0.3} reduce={reduce} className="paper-layer">
            <FujiLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={60} scale={1.22} depth={22} delay={0.4} reduce={reduce} className="cloud-drift">
            <CloudLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={150} scale={1.38} depth={32} delay={0.5} reduce={reduce} className="paper-layer">
            <MidRange />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={230} scale={1.6} depth={44} delay={0.6} reduce={reduce} className="paper-layer">
            <HillLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={330} scale={1.95} depth={58} delay={0.7} reduce={reduce} className="paper-layer">
            <WaveLayer />
          </Layer>

          {/* cranes */}
          <motion.div
            className="absolute right-[8%] top-[20%] w-[clamp(56px,7vw,110px)]"
            style={{ x: crane1X, y: crane1Y }}
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, x: 140 }}
              animate={go ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 2.2, delay: 1, ease }}
            >
              <Crane className="w-full -scale-x-100" />
            </motion.div>
          </motion.div>
          <motion.div
            className="absolute right-[26%] top-[58%] hidden w-[clamp(40px,4vw,70px)] md:block"
            style={{ x: crane2X, y: crane2Y, scale: crane2S }}
          >
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={go ? { opacity: 1 } : undefined}
              transition={{ duration: 2, delay: 1.5 }}
            >
              <Crane className="w-full -scale-x-100" />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* ---------- Nearest layer: pine bough framing the corner ---------- */}
        <motion.div
          aria-hidden
          className="paper-layer pointer-events-none absolute -right-[2vw] -top-[2vh] z-[5] hidden w-[40vw] max-w-[640px] md:block"
          style={{ x: boughX, y: boughY, scale: boughS, rotate: boughR }}
          initial={reduce ? false : { opacity: 0, x: 80, y: -60 }}
          animate={go ? { opacity: 1, x: 0, y: 0 } : undefined}
          transition={{ duration: 1.8, delay: 0.5, ease }}
        >
          <PineBough className="w-full origin-top-right" />
        </motion.div>

        {/* ---------- Foreground text ---------- */}
        <motion.div
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-4 pt-28 sm:px-8 md:justify-center md:pb-[16vh] md:pt-24"
          style={{ y: textY, opacity: textOpacity, filter: textBlur }}
        >
          {/* soft paper glow behind the copy so it stays legible over the scenery */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 hidden md:block"
            style={{
              left: "-30%",
              top: "-5%",
              width: "115%",
              height: "120%",
              // closest-side keeps the glow fully transparent at the box edges (no visible border)
              background:
                "radial-gradient(closest-side at 50% 58%, color-mix(in oklab, var(--paper) 80%, transparent) 0%, color-mix(in oklab, var(--paper) 50%, transparent) 45%, transparent 100%)",
            }}
          />
          <motion.p
            className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted max-sm:text-[10px]"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            <span className="inline-block h-px w-10 shrink-0 bg-shu max-sm:mt-[0.55em] max-sm:self-start" />
            {/* phones: name on the first line, role below it, instead of wrapping mid-phrase */}
            <span className="flex flex-col gap-1.5 sm:block">
              <span>{profile.name}</span>
              <span>
                <span className="max-sm:hidden"> · </span>
                {profile.role}
              </span>
            </span>
          </motion.p>

          <h1 className="font-display text-[clamp(2.7rem,min(7.4vw,11vh),7rem)] leading-[0.92] tracking-[-0.02em]">
            {headline.map((line, li) => (
              <span key={li} className="block overflow-hidden pb-[0.08em]">
                {line.map((w, wi) => (
                  <motion.span
                    key={wi}
                    className={`mr-[0.22em] inline-block ${w.italic ? "italic text-shu" : ""}`}
                    initial={reduce ? false : { y: "110%", rotate: 4 }}
                    animate={go ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ duration: 1.1, delay: 0.35 + li * 0.12 + wi * 0.05, ease }}
                  >
                    {w.text}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-6 max-w-lg text-base leading-relaxed text-ink/80 sm:text-lg"
            style={{ textShadow: "0 0 14px var(--paper), 0 0 4px var(--paper), 0 0 1px var(--paper)" }}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, delay: 1.1, ease }}
          >
            {profile.intro}
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap gap-3"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, delay: 1.25, ease }}
          >
            <a
              href="#work"
              data-magnetic
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              See the work
              <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#contact"
              data-magnetic
              className="inline-flex items-center rounded-full border border-line bg-paper/60 px-6 py-3 text-sm font-medium backdrop-blur transition-colors hover:border-ink"
            >
              Get in touch
            </a>
          </motion.div>
        </motion.div>

        {/* Scroll cue: frosted pill that stays legible over the wave pattern */}
        <motion.div
          className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 md:block"
          style={{ opacity: cueOpacity }}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, delay: 1.6, ease }}
          >
          <motion.a
            href="#work"
            data-magnetic
            aria-label="Scroll to the projects"
            className="group flex items-center gap-3 rounded-full border border-line bg-[color-mix(in_oklab,var(--paper)_78%,transparent)] py-2 pl-2 pr-4 shadow-[0_12px_30px_-12px_rgb(0_0_0/0.35)] backdrop-blur-md transition-colors hover:border-shu"
            animate={reduce ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* mouse with a rolling ink-drop wheel */}
            <span className="relative grid h-9 w-6 place-items-start justify-center rounded-full border-[1.5px] border-ink/70 pt-1.5">
              <motion.span
                className="block h-2 w-[3px] rounded-full bg-shu"
                animate={reduce ? undefined : { y: [0, 9, 9], opacity: [1, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: [0.5, 0, 0.3, 1], times: [0, 0.7, 1] }}
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink">Scroll</span>
              <span className="text-[11px] text-muted">to explore the work</span>
            </span>
            <span className="ml-1 grid size-7 rotate-[-6deg] place-items-center rounded-md border-[1.5px] border-shu font-jp text-sm font-bold text-shu transition-transform group-hover:rotate-0">
              下
            </span>
          </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
