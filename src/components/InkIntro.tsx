"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue } from "motion/react";
import { markIntroDone } from "@/lib/intro";
import { profile } from "@/data/site";

// Brush strokes for 結 in a 100 × 100 box, in stroke order:
// 糸 (thread) on the left, then 士 + 口 on the right.
const STROKES = [
  "M25 9 Q20 18 13 26 Q20 28 27 33",
  "M31 21 Q22 35 12 46 Q24 44 35 41",
  "M29 37 Q33 40 37 46",
  "M23 45 L23 90",
  "M15 62 Q12 70 8 77",
  "M30 61 Q34 67 37 74",
  "M48 22 L91 22",
  "M70 8 L70 41",
  "M55 41 L85 41",
  "M53 54 L53 88",
  "M53 54 L87 54 L87 88",
  "M53 86 L87 86",
];
const STROKE_TIME = 0.13;

export default function InkIntro() {
  const [phase, setPhase] = useState<"check" | "play" | "gone">("check");
  const hole = useMotionValue(-8); // radius of the reveal, in vmax (starts fully closed)
  const mask = useMotionTemplate`radial-gradient(circle at 50% 46%, transparent ${hole}vmax, black calc(${hole}vmax + 7vmax))`;

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("ink-intro") === "1";
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      markIntroDone();
      const id = requestAnimationFrame(() => setPhase("gone"));
      return () => cancelAnimationFrame(id);
    }
    const startId = requestAnimationFrame(() => setPhase("play"));
    document.documentElement.style.overflow = "hidden";

    const brushDone = STROKES.length * STROKE_TIME + 0.35;
    const stampAt = brushDone + 0.1;
    const revealAt = stampAt + 0.55;

    const finish = () => {
      try {
        sessionStorage.setItem("ink-intro", "1");
      } catch {}
      document.documentElement.style.overflow = "";
      setPhase("gone");
    };

    const timers: number[] = [];
    const reveal = () => {
      markIntroDone();
      animate(hole, 120, { duration: 1.1, ease: [0.65, 0, 0.35, 1], onComplete: finish });
    };
    timers.push(window.setTimeout(reveal, revealAt * 1000));

    const skip = () => {
      timers.forEach(clearTimeout);
      reveal();
    };
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("wheel", skip, { once: true, passive: true });
    return () => {
      cancelAnimationFrame(startId);
      timers.forEach(clearTimeout);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      document.documentElement.style.overflow = "";
    };
  }, [hole]);

  if (phase === "gone") return null;

  const stampDelay = STROKES.length * STROKE_TIME + 0.45;

  return (
    <motion.div
      aria-hidden
      className="fixed inset-0 z-[90] grid place-items-center bg-paper [animation:intro-failsafe_0.01s_9s_forwards]"
      style={{ maskImage: mask, WebkitMaskImage: mask, opacity: phase === "check" ? 1 : undefined }}
    >
      {phase === "play" && (
        <div className="relative flex flex-col items-center">
          <svg viewBox="0 0 100 100" className="size-[min(46vmin,340px)] overflow-visible">
            <defs>
              {/* rough the edges like a real brush on washi */}
              <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
                <feDisplacementMap in="SourceGraphic" scale="2.2" />
              </filter>
            </defs>
            <g filter="url(#brush)" fill="none" stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
              {STROKES.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  strokeWidth={i < 6 ? 6.5 : 7.5}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    pathLength: { duration: STROKE_TIME * 1.6, delay: 0.25 + i * STROKE_TIME, ease: [0.5, 0, 0.2, 1] },
                    opacity: { duration: 0.01, delay: 0.25 + i * STROKE_TIME },
                  }}
                />
              ))}
            </g>
          </svg>

          {/* the hanko seal stamps down */}
          <motion.div
            className="absolute -bottom-2 -right-6 grid size-16 place-items-center rounded-lg border-[3px] border-shu font-jp text-2xl font-bold text-shu sm:-right-10 sm:size-20 sm:text-3xl"
            initial={{ opacity: 0, scale: 2.4, rotate: -24 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ delay: stampDelay, type: "spring", stiffness: 420, damping: 16 }}
          >
            {profile.initials}
          </motion.div>

          <motion.p
            className="mt-8 font-mono text-[10px] uppercase tracking-[0.4em] text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            {profile.name}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}
