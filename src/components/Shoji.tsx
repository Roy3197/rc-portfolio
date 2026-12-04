"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

/**
 * Scroll-driven shoji transition between two sections. The component is a
 * one-screen spacer; while it passes through the viewport, two rice-paper
 * screens slide shut over the outgoing section (showing a kanji title), then
 * slide open to reveal the incoming one.
 */
export default function Shoji({ kanji, seal, label, sub }: { kanji: string; seal: string; label: string; sub: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });

  // 0 → 0.38 closing, 0.38 → 0.62 closed, 0.62 → 1 opening
  const left = useTransform(p, [0.04, 0.38, 0.62, 0.96], ["-101%", "0%", "0%", "-101%"]);
  const right = useTransform(p, [0.04, 0.38, 0.62, 0.96], ["101%", "0%", "0%", "101%"]);
  const visibility = useTransform(p, (v) => (v > 0.02 && v < 0.98 ? "visible" : "hidden"));
  const titleOpacity = useTransform(p, [0.32, 0.42, 0.58, 0.68], [0, 1, 1, 0]);
  const titleY = useTransform(p, [0.32, 0.5, 0.68], [30, 0, -30]);
  const titleScale = useTransform(p, [0.32, 0.5, 0.68], [0.92, 1, 1.06]);

  if (reduce) return null;

  // A full-screen backdrop blur is one of the most expensive things a phone
  // GPU can be asked to repaint every frame, so small screens get a more
  // opaque paper instead.
  const panel =
    "absolute inset-y-0 w-1/2 overflow-hidden border-[#3b2a1e] [background-color:color-mix(in_oklab,var(--paper)_94%,transparent)] md:backdrop-blur-[10px] md:[background-color:color-mix(in_oklab,var(--paper)_72%,transparent)]";
  const lattice = {
    backgroundImage:
      "linear-gradient(90deg, rgb(59 42 30 / 0.85) 3px, transparent 3px), linear-gradient(rgb(59 42 30 / 0.85) 3px, transparent 3px)",
    backgroundSize: "calc(100% / 4) 120px",
  };

  return (
    <div ref={ref} aria-hidden className="relative h-[75svh] md:h-[110svh]">
      <motion.div className="pointer-events-none fixed inset-0 z-[45]" style={{ visibility }}>
        <motion.div className={`${panel} left-0 border-r-[6px]`} style={{ x: left }}>
          <div className="absolute inset-0 opacity-70" style={lattice} />
          {/* door pull */}
          <span className="absolute right-6 top-[78%] h-16 w-3 rounded-full border-2 border-[#3b2a1e]" />
        </motion.div>
        <motion.div className={`${panel} right-0 border-l-[6px]`} style={{ x: right }}>
          <div className="absolute inset-0 opacity-70" style={lattice} />
          <span className="absolute left-6 top-[78%] h-16 w-3 rounded-full border-2 border-[#3b2a1e]" />
        </motion.div>

        {/* title painted across the closed doors */}
        <motion.div
          className="absolute inset-0 grid place-items-center"
          style={{ opacity: titleOpacity, y: titleY, scale: titleScale }}
        >
          <div className="flex flex-col items-center text-center">
            <span className="font-jp text-[clamp(6rem,18vw,14rem)] font-bold leading-none text-ink drop-shadow-[0_6px_30px_rgb(0_0_0/0.15)]">
              {kanji}
            </span>
            <span className="mt-4 grid size-16 rotate-[-6deg] place-items-center rounded-md border-[3px] border-shu font-jp text-3xl font-bold text-shu">
              {seal}
            </span>
            <span className="mt-5 font-display text-[clamp(2rem,4vw,3.4rem)] italic text-ink">{label}</span>
            <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.35em] text-muted">{sub}</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
