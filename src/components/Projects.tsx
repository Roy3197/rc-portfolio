"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { countWord, projects, type Project } from "@/data/site";
import TiltCard from "./TiltCard";
import ProjectVisual from "./ProjectVisual";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import StatusBadge from "./StatusBadge";

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [horizontal, setHorizontal] = useState(false);
  const [distance, setDistance] = useState(0);
  const distanceMV = useMotionValue(0);
  // Scroll progress (0–1) at which each panel is centred, and how much
  // progress one viewport width represents. Drives the coverflow rotation.
  const centersMV = useMotionValue<number[]>([]);
  const spanMV = useMotionValue(0);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      const track = trackRef.current;
      const on = mq.matches && !reduce;
      setHorizontal(on);
      const d = on && track ? Math.max(0, track.scrollWidth - window.innerWidth) : 0;
      setDistance(d);
      distanceMV.set(d);
      if (on && track && d > 0) {
        const vw = window.innerWidth;
        const panels = Array.from(track.querySelectorAll<HTMLElement>("[data-panel]"));
        centersMV.set(panels.map((el) => (el.offsetLeft + el.offsetWidth / 2 - vw / 2) / d));
        spanMV.set(vw / d);
      } else {
        centersMV.set([]);
        spanMV.set(0);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (trackRef.current) ro.observe(trackRef.current);
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [reduce, distanceMV, centersMV, spanMV]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.35 });
  const x = useTransform(() => -progress.get() * distanceMV.get());

  // "Colour world": blend each project's accent by how centred it is.
  const accents = projects.map((p) => {
    const n = parseInt(p.accent.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
  const world = useTransform(() => {
    const c = centersMV.get();
    const s = spanMV.get();
    const pr = progress.get();
    let r = 0, g = 0, b = 0, wsum = 0;
    accents.forEach((a, i) => {
      if (c[i] === undefined || !s) return;
      const w = Math.max(0, 1 - Math.abs((pr - c[i]) / s) * 1.1);
      r += a[0] * w; g += a[1] * w; b += a[2] * w; wsum += w;
    });
    if (!wsum) return "rgb(0 0 0 / 0)";
    const strength = Math.min(1, wsum);
    return `rgb(${(r / wsum) | 0} ${(g / wsum) | 0} ${(b / wsum) | 0} / ${(0.55 * strength).toFixed(3)})`;
  });
  const worldBg = useMotionTemplate`radial-gradient(60% 75% at 68% 52%, ${world}, transparent 72%), radial-gradient(40% 50% at 12% 88%, ${world}, transparent 70%)`;

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative"
      style={horizontal ? { height: `calc(100svh + ${distance}px)` } : undefined}
    >
      <div className={horizontal ? "sticky top-0 flex h-svh flex-col justify-center overflow-hidden" : ""}>
        {horizontal && <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: worldBg }} />}
        <motion.div
          ref={trackRef}
          className={
            horizontal
              ? "flex w-max items-center gap-[6vw] pl-[6vw] pr-[10vw]"
              : "flex flex-col gap-28 px-4 py-24 sm:px-8"
          }
          style={{ x }}
        >
          <Intro horizontal={horizontal} />
          {projects.map((p, i) => (
            <Panel
              key={p.slug}
              project={p}
              i={i}
              progress={progress}
              centers={centersMV}
              span={spanMV}
              horizontal={horizontal}
            />
          ))}
          <Outro horizontal={horizontal} />
        </motion.div>

        {horizontal && (
          <div className="absolute inset-x-[6vw] bottom-8 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
            <span>Selected work</span>
            <span className="relative h-px flex-1 bg-line">
              <motion.span className="absolute inset-0 origin-left bg-shu" style={{ scaleX: progress }} />
            </span>
            <span>{String(projects.length).padStart(2, "0")} projects</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Intro({ horizontal }: { horizontal: boolean }) {
  return (
    <div className={horizontal ? "w-[34vw] shrink-0" : "max-w-xl"}>
      <p className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
        <span className="inline-block h-px w-10 bg-shu" /> Selected work
      </p>
      <h2 className="font-display text-[clamp(3rem,6vw,6rem)] leading-[0.95] tracking-[-0.02em]">
        {countWord(projects.length)} products,
        <br />
        <span className="italic text-shu">shipped</span> and live.
      </h2>
      <p className="mt-6 max-w-md leading-relaxed text-muted">
        Realtime support, hospitality, beauty, language learning and self-publishing — each one designed,
        built and launched end to end.
      </p>
      {horizontal && (
        <p className="mt-10 flex items-center gap-3 text-sm text-muted">
          Keep scrolling <ArrowRight size={16} aria-hidden className="text-shu" />
        </p>
      )}
    </div>
  );
}

function Outro({ horizontal }: { horizontal: boolean }) {
  return (
    <div className={horizontal ? "w-[28vw] shrink-0" : ""}>
      <p className="font-jp text-[clamp(5rem,12vw,11rem)] font-bold leading-none text-stroke">次</p>
      <p className="mt-4 font-display text-4xl">What&apos;s next?</p>
      <a href="#contact" className="group mt-4 inline-flex items-center gap-2 text-sm text-muted hover:text-shu">
        Let&apos;s build it together
        <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
      </a>
    </div>
  );
}

function Panel({
  project,
  i,
  progress,
  centers,
  span,
  horizontal,
}: {
  project: Project;
  i: number;
  progress: MotionValue<number>;
  centers: MotionValue<number[]>;
  span: MotionValue<number>;
  horizontal: boolean;
}) {
  // d: -1 when the panel is one viewport to the right, 0 centred, +1 one viewport to the left.
  const d = useTransform(() => {
    const c = centers.get()[i];
    const s = span.get();
    if (c === undefined || !s) return 0;
    return Math.max(-1.4, Math.min(1.4, (progress.get() - c) / s));
  });
  const rotateY = useTransform(d, [-1, 0, 1], [-48, 0, 48]);
  const z = useTransform(d, [-1, 0, 1], [-420, 0, -420]);
  const opacity = useTransform(d, [-1.2, -0.6, 0, 0.6, 1.2], [0.15, 0.75, 1, 0.75, 0.15]);
  const kanjiX = useTransform(d, [-1, 1], [260, -260]);
  const cardRotate = useTransform(d, [-1, 0, 1], [18, 0, -18]);
  // pieces of the screenshot lift off while the card swings in/out, and settle when centred
  const explode = useTransform(d, [-1, -0.32, -0.06, 0.06, 0.32, 1], [0.35, 1, 0, 0, 1, 0.35]);

  return (
    <div data-panel className={horizontal ? "shrink-0 [perspective:1800px]" : ""}>
      <motion.article
        className={`relative isolate grid items-center ${
          horizontal ? "w-[min(1180px,82vw)] grid-cols-[0.9fr_1.25fr] gap-10 [transform-style:preserve-3d]" : "gap-16 lg:grid-cols-2 lg:gap-10"
        }`}
        style={horizontal ? { rotateY, z, opacity } : undefined}
      >
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -top-[18vh] left-[-2vw] -z-10 select-none font-jp text-[clamp(10rem,30vw,26rem)] font-bold leading-none opacity-[0.07]"
          style={horizontal ? { x: kanjiX } : undefined}
        >
          {project.kanji}
        </motion.span>

        <div>
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-sm text-shu">{project.index}</span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{project.category}</span>
            {project.status !== "Live" && <StatusBadge status={project.status} />}
          </div>
          <h3 className="mt-3 font-display text-[clamp(2.6rem,4.6vw,4.5rem)] leading-none tracking-[-0.01em]">
            {project.title}
          </h3>
          <p className="mt-2 font-jp text-sm text-muted">
            <span className="mr-2 text-ink">{project.kanji}</span>
            {project.reading}
          </p>
          <p className="mt-6 max-w-md leading-relaxed">{project.summary}</p>
          {/* on phones the highlights live in the case study, keeping each card to about a screen */}
          <ul className="mt-6 space-y-2 text-sm text-muted max-sm:hidden">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: project.accent }} />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <span key={s} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href={`/projects/${project.slug}`}
              className="group inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              Read the case study
              <span className="grid size-7 place-items-center rounded-full bg-shu text-white transition-transform duration-500 group-hover:translate-x-0.5">
                <ArrowRight size={15} aria-hidden />
              </span>
            </Link>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-medium transition-colors hover:border-shu hover:text-shu"
            >
              Visit {project.domain}
              <ArrowUpRight
                size={16}
                aria-hidden
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>

        <motion.div
          style={horizontal ? { rotateY: cardRotate, ["--explode" as string]: explode } : undefined}
          className={`relative [transform-style:preserve-3d] ${horizontal ? "" : "max-lg:order-first"}`}
        >
          {/* soft accent glow behind the card */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-[12%] -z-10 rounded-full opacity-40 blur-3xl max-sm:hidden"
            style={{ background: `radial-gradient(closest-side, ${project.accent}, transparent)` }}
          />
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="Visit"
            data-ripple-host
            aria-label={`Open ${project.title} (${project.domain})`}
            className="group/card block"
          >
            <TiltCard>
              <ProjectVisual project={project} />
            </TiltCard>
          </a>
        </motion.div>
      </motion.article>
    </div>
  );
}
