"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { profile } from "@/data/site";
import Reveal from "./Reveal";
import { DeskArt } from "./illustrations";

export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  // fully lit once the paragraph is centred on screen
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "center 0.5"] });
  const words = profile.about.split(" ");
  const sealRotate = useTransform(scrollYProgress, [0, 1], [-30, 20]);

  return (
    <section id="about" className="relative mx-auto max-w-7xl px-4 py-32 sm:px-8 sm:py-44">
      <div className="grid gap-12 lg:grid-cols-[0.42fr_1fr]">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
            <span className="inline-block h-px w-10 bg-shu" /> About
          </p>
          <div className="relative mt-10 max-w-[360px]">
            <DeskArt className="w-full" />
            <motion.div
              aria-hidden
              className="absolute -right-2 -top-6 grid size-20 place-items-center rounded-xl border-[3px] border-shu bg-paper font-jp text-3xl font-bold text-shu"
              style={reduce ? undefined : { rotate: sealRotate }}
            >
              {profile.initials}
            </motion.div>
          </div>
        </Reveal>

        <div>
          <p ref={ref} className="font-display text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.15] tracking-[-0.01em]">
            {words.map((w, i) => (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} reduce={!!reduce}>
                {w}
              </Word>
            ))}
          </p>

          <div className="mt-16 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
            {profile.facts.map(({ title: t, text: d }, i) => (
              <Reveal key={t} delay={i * 0.1}>
                <p className="font-display text-2xl">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
  reduce,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  reduce: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span className="mr-[0.25em] inline-block" style={reduce ? undefined : { opacity }}>
      {children}
    </motion.span>
  );
}
