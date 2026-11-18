"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { capabilities } from "@/data/site";
import Reveal from "./Reveal";

// A 3D cylinder of skill tiles. It spins on its own (CSS) and the scroll
// position adds extra rotation and tilt (motion), so it reacts to the reader.
export default function SkillRing() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 20 });
  const rotY = useTransform(p, [0, 1], [reduce ? 0 : 140, reduce ? 0 : -140]);
  const rotX = useTransform(p, [0, 0.5, 1], [reduce ? -10 : -26, -10, reduce ? -10 : 8]);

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
        className="relative mx-auto mt-6 grid h-[clamp(320px,52vw,560px)] place-items-center [perspective:1100px] [transform-style:preserve-3d]"
        style={{ ["--r" as string]: "clamp(200px, 34vw, 470px)" }}
      >
        {/* glowing core */}
        <div aria-hidden className="absolute size-[clamp(96px,18vw,220px)] rounded-full bg-shu [transform:translateZ(0px)]" />
        <span aria-hidden className="absolute font-jp text-[clamp(3rem,9vw,8rem)] font-bold leading-none text-paper [transform:translateZ(1px)]">
          結
        </span>

        <motion.div className="relative [transform-style:preserve-3d]" style={{ rotateX: rotX, rotateY: rotY }}>
          <div className="relative [transform-style:preserve-3d] max-md:[transform:rotateX(-16deg)]">
          <div className="ring-spin relative [transform-style:preserve-3d]">
            {capabilities.map((c, i) => (
              <div
                key={c}
                className="absolute left-1/2 top-1/2 flex h-[clamp(40px,6vw,72px)] w-[clamp(92px,14vw,190px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-line bg-card/90 px-3 text-center font-display text-[clamp(0.85rem,1.7vw,1.6rem)] leading-tight shadow-[0_20px_40px_-20px_rgb(0_0_0/0.35)] [backface-visibility:visible]"
                style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r))` }}
              >
                <span className="mr-2 font-jp text-xs text-shu">{String(i + 1).padStart(2, "0")}</span>
                {c}
              </div>
            ))}
          </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
