"use client";

import { useRef, type ReactNode } from "react";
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
import { CloudLayer, Crane, FarMountains, MidHills, SunLayer, WaveLayer } from "./illustrations";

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
  y: number;
  scale: number;
  depth: number;
  delay: number;
  reduce: boolean;
  className?: string;
}) {
  const sy = useTransform(p, [0, 1], [0, reduce ? 0 : y]);
  const ss = useTransform(p, [0, 1], [1, reduce ? 1 : scale]);
  const px = useTransform(mx, (v) => v * depth);
  const py = useTransform(my, (v) => v * depth * 0.5);
  const totalY = useTransform(() => sy.get() + py.get());
  return (
    <motion.div
      className="absolute inset-0"
      initial={reduce ? false : { opacity: 0, y: 70 }}
      animate={{ opacity: 1, y: 0 }}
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
  const textBlur = useTransform(p, [0, 0.5], ["blur(0px)", reduce ? "blur(0px)" : "blur(6px)"]);
  const cueOpacity = useTransform(p, [0, 0.12], [1, 0]);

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
          <div
            aria-hidden
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
              maskImage: "linear-gradient(to bottom, black, transparent 75%)",
            }}
          />
          <Layer p={p} mx={sx} my={sy} y={260} scale={1.05} depth={-8} delay={0.1} reduce={reduce}>
            <SunLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={120} scale={1.12} depth={10} delay={0.25} reduce={reduce}>
            <FarMountains />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={60} scale={1.25} depth={22} delay={0.4} reduce={reduce} className="cloud-drift">
            <CloudLayer />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={140} scale={1.45} depth={34} delay={0.55} reduce={reduce}>
            <MidHills />
          </Layer>
          <Layer p={p} mx={sx} my={sy} y={320} scale={1.9} depth={52} delay={0.7} reduce={reduce}>
            <WaveLayer />
          </Layer>

          {/* cranes */}
          <motion.div
            className="absolute right-[8%] top-[20%] w-[clamp(56px,7vw,110px)]"
            style={{ x: crane1X, y: crane1Y }}
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, x: 140 }}
              animate={{ opacity: 1, x: 0 }}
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
              animate={{ opacity: 1 }}
              transition={{ duration: 2, delay: 1.5 }}
            >
              <Crane className="w-full -scale-x-100" />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* ---------- Foreground text ---------- */}
        <motion.div
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-4 pt-28 sm:px-8 md:justify-center md:pb-[16vh] md:pt-24"
          style={{ y: textY, opacity: textOpacity, filter: textBlur }}
        >
          <motion.p
            className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted max-sm:text-[10px]"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            <span className="inline-block h-px w-10 bg-shu" />
            {profile.name} · {profile.role}
          </motion.p>

          <h1 className="font-display text-[clamp(2.7rem,min(7.4vw,11vh),7rem)] leading-[0.92] tracking-[-0.02em]">
            {headline.map((line, li) => (
              <span key={li} className="block overflow-hidden pb-[0.08em]">
                {line.map((w, wi) => (
                  <motion.span
                    key={wi}
                    className={`mr-[0.22em] inline-block ${w.italic ? "italic text-shu" : ""}`}
                    initial={reduce ? false : { y: "110%", rotate: 4 }}
                    animate={{ y: "0%", rotate: 0 }}
                    transition={{ duration: 1.1, delay: 0.35 + li * 0.12 + wi * 0.05, ease }}
                  >
                    {w.text}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.1, ease }}
          >
            {profile.intro}
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap gap-3"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.25, ease }}
          >
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              See the work
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center rounded-full border border-line bg-paper/60 px-6 py-3 text-sm font-medium backdrop-blur transition-colors hover:border-ink"
            >
              Get in touch
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          aria-hidden
          className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 rounded-full bg-paper/70 px-3 pb-2 pt-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-muted backdrop-blur md:flex"
          style={{ opacity: cueOpacity }}
        >
          scroll
          <span className="relative h-8 w-px overflow-hidden bg-line">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-shu"
              animate={reduce ? undefined : { y: ["-100%", "200%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
