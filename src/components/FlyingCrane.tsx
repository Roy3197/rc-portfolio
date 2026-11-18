"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Crane } from "./illustrations";

/**
 * A paper crane that glides across the footer as you scroll and lands on the
 * element marked `data-crane-perch` (the email button), leaving a faint trail.
 */
export default function FlyingCrane() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [box, setBox] = useState({ w: 1200, h: 800, px: 300, py: 500 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      const perch = document.querySelector<HTMLElement>("[data-crane-perch]");
      if (!el || !perch) return;
      const r = el.getBoundingClientRect();
      const pr = perch.getBoundingClientRect();
      setBox({
        w: r.width,
        h: r.height,
        px: pr.left - r.left + pr.width * 0.78,
        py: pr.top - r.top,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Cubic bezier: enter top-left, swoop through the upper sky, glide down to the perch.
  const P0 = { x: -0.08 * box.w, y: 0.12 * box.h };
  const P1 = { x: 0.45 * box.w, y: -0.05 * box.h };
  const P2 = { x: 0.95 * box.w, y: 0.15 * box.h };
  const P3 = { x: box.px, y: box.py - 6 };
  const at = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x,
      y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y,
    };
  };
  const landT = (v: number) => Math.min(1, v / 0.85);

  const x = useTransform(p, (v) => at(landT(v)).x);
  const y = useTransform(p, (v) => at(landT(v)).y);
  const rotate = useTransform(p, (v) => {
    const t = landT(v);
    if (t >= 0.995) return 0;
    const a = at(t);
    const b = at(Math.min(1, t + 0.01));
    const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    // flying right-to-left after the swoop → mirror handled by scaleX
    return b.x < a.x ? ang - 180 : ang;
  });
  const flipX = useTransform(p, (v) => {
    const t = landT(v);
    const a = at(t);
    const b = at(Math.min(1, t + 0.01));
    return b.x < a.x - 0.01 ? -1 : 1;
  });
  const trail = useTransform(p, (v) => landT(v));
  const landed = useTransform(p, (v) => (landT(v) >= 0.995 ? 1 : 0));
  const [isLanded, setLanded] = useState(false);
  useEffect(() => landed.on("change", (v) => setLanded(v === 1)), [landed]);

  let d = "";
  for (let i = 0; i <= 60; i++) {
    const pt = at(i / 60);
    d += `${i ? "L" : "M"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)} `;
  }

  if (reduce) return null;

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-20">
      <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none">
        <motion.path d={d} fill="none" stroke="var(--shu)" strokeWidth="1.2" strokeOpacity="0.3" style={{ pathLength: trail }} />
      </svg>
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <div className="w-[clamp(56px,6vw,90px)] -translate-x-1/2 -translate-y-[85%]">
          <motion.div style={{ rotate, scaleX: flipX }}>
            <Crane className="w-full" flap={!isLanded} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
