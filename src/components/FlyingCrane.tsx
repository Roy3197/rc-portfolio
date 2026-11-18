"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Crane } from "./illustrations";

// A paper crane that flies across the footer along a wavy path as you scroll,
// leaving a dashed trail behind it.
export default function FlyingCrane() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  // Path: x goes 0 → 100%, y follows a sine wave.
  const path = (t: number) => ({ x: t, y: 50 + Math.sin(t * Math.PI * 2.2) * 32 });
  const left = useTransform(p, (t) => `${path(t).x * 92}%`);
  const top = useTransform(p, (t) => `${path(t).y}%`);
  const rotate = useTransform(p, (t) => {
    const a = path(t);
    const b = path(Math.min(1, t + 0.01));
    return (Math.atan2((b.y - a.y) * 0.5, (b.x - a.x) * 100) * 180) / Math.PI;
  });
  const trail = useTransform(p, [0, 1], [0, 1]);

  let d = "";
  for (let i = 0; i <= 60; i++) {
    const { x, y } = path(i / 60);
    d += `${i ? "L" : "M"}${(x * 920 + 40).toFixed(1)} ${y.toFixed(2)} `;
  }

  if (reduce) return null;

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-6 h-[clamp(110px,14vw,170px)]">
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <motion.path
          d={d}
          fill="none"
          stroke="var(--shu)"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          style={{ pathLength: trail }}
        />
      </svg>
      <motion.div
        className="absolute w-[clamp(60px,7vw,100px)] -translate-y-1/2"
        style={{ left, top, rotate }}
      >
        <Crane className="w-full" />
      </motion.div>
    </div>
  );
}
