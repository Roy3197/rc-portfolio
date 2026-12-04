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

/** Each project's accent as [r, g, b], for blending the background "colour world". */
const ACCENTS = projects.map((p) => {
  const n = parseInt(p.accent.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
});

/** Weighted blend of the project accents, as a CSS colour. */
function blendAccents(weight: (i: number) => number, alpha: number) {
  let r = 0, g = 0, b = 0, wsum = 0;
  ACCENTS.forEach((a, i) => {
    const w = weight(i);
    if (w <= 0) return;
    r += a[0] * w; g += a[1] * w; b += a[2] * w; wsum += w;
  });
  if (!wsum) return "rgb(0 0 0 / 0)";
  return `rgb(${(r / wsum) | 0} ${(g / wsum) | 0} ${(b / wsum) | 0} / ${(alpha * Math.min(1, wsum)).toFixed(3)})`;
}

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [horizontal, setHorizontal] = useState(false);
  // Below the desktop gallery breakpoint the work is shown as a stacking card deck.
  const [deck, setDeck] = useState(false);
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
      setDeck(!mq.matches && !reduce);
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
  const world = useTransform(() => {
    const c = centersMV.get();
    const s = spanMV.get();
    const pr = progress.get();
    return blendAccents((i) => (c[i] === undefined || !s ? 0 : 1 - Math.abs((pr - c[i]) / s) * 1.1), 0.55);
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
          {deck ? (
            <Deck />
          ) : (
            projects.map((p, i) => (
              <Panel
                key={p.slug}
                project={p}
                i={i}
                progress={progress}
                centers={centersMV}
                span={spanMV}
                horizontal={horizontal}
              />
            ))
          )}
          {/* in the deck, the outro is the final card */}
          {!deck && <Outro horizontal={horizontal} />}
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

/* ------------------------------------------------------------------------
 * Phone / tablet: a stacking card deck.
 * Every card pins below the nav; the next one slides up over it while the
 * pinned card shrinks back and darkens. As a card slides in, pieces of its
 * screenshot lift off in 3D and settle once it has pinned, and the
 * background blends to the accent of the card on top.
 * Only transforms and opacity change per frame, which phones composite cheaply.
 * ---------------------------------------------------------------------- */

/** Pin line below the nav, and the extra offset per card so the stack's edges peek out. */
const STICK = 76;
const PEEK = 8;
/** The projects plus a closing "What's next?" card. */
const DECK_COUNT = projects.length + 1;
const CARD_H = `calc(100svh - ${STICK + 26 + (DECK_COUNT - 1) * PEEK}px)`;

function Deck() {
  const ref = useRef<HTMLDivElement>(null);
  const top = useMotionValue(0);
  const slot = useMotionValue(1);
  const vh = useMotionValue(800);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      top.set(el.getBoundingClientRect().top + window.scrollY);
      slot.set(el.offsetHeight / DECK_COUNT);
      vh.set(window.innerHeight);
    };
    measure();
    // anything above the deck changing height moves it, so watch the whole page
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [top, slot, vh]);

  const { scrollY } = useScroll();
  // Fractional deck position: i when card i reaches the pin line.
  const s = useTransform(() => (scrollY.get() - top.get() + STICK) / slot.get());
  const world = useTransform(() => {
    const v = s.get();
    return blendAccents((i) => 1 - Math.abs(v - i), 0.5);
  });
  const worldBg = useMotionTemplate`radial-gradient(85% 55% at 50% 40%, ${world}, transparent 75%)`;

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-xl">
      {/* full-width colour wash that stays on screen for the length of the deck */}
      <motion.div
        aria-hidden
        className="pointer-events-none sticky top-0 -mb-[100svh] ml-[calc(50%-50vw)] h-svh w-screen"
        style={{ background: worldBg }}
      />
      {projects.map((p, i) => (
        <DeckCard key={p.slug} project={p} i={i} s={s} slot={slot} vh={vh} />
      ))}
      <DeckCard i={projects.length} s={s} slot={slot} vh={vh} />
    </div>
  );
}

function DeckCard({
  project,
  i,
  s,
  slot,
  vh,
}: {
  /** omitted for the closing "What's next?" card */
  project?: Project;
  i: number;
  s: MotionValue<number>;
  slot: MotionValue<number>;
  vh: MotionValue<number>;
}) {
  const last = i === DECK_COUNT - 1;
  const pin = STICK + i * PEEK;

  // 0 → 1 while the next card slides over this one
  const cover = useTransform(s, (v) => (last ? 0 : Math.min(1, Math.max(0, v - i))));
  const scale = useTransform(cover, [0, 1], [1, 0.9]);
  const dim = useTransform(cover, [0, 1], [0, 0.62]);
  // Once the next card fully covers this one only its top edge peeks out, so
  // stop drawing its contents. Keeping every card's screenshots alive exhausts
  // GPU memory on phones, which then paints the stack as black slabs.
  const visibility = useTransform(s, (v) => (!last && v - i >= 1 ? "hidden" : "visible"));

  // 0 when the card's top enters at the bottom of the screen, 1 once it has pinned
  const enter = useTransform(() => {
    const y = STICK + (i - s.get()) * slot.get(); // where the card's top would be if it didn't pin
    const travel = Math.max(1, vh.get() - pin);
    return Math.min(1, Math.max(0, 1 - (y - pin) / travel));
  });
  // the preview grows into place as the card lands (2D only: 3D layers
  // mis-sort across stacked sticky cards on mobile browsers)
  const settle = useTransform(enter, [0, 1], [0.9, 1]);

  return (
    <div data-panel className="sticky isolate" style={{ top: pin, zIndex: i + 1, height: `calc(100svh - ${STICK}px)` }}>
      <motion.article
        className="relative flex max-h-[700px] flex-col rounded-[28px] border border-line bg-card p-4 pb-6 shadow-[0_-18px_40px_-24px_rgb(0_0_0/0.6)]"
        style={{ height: CARD_H, scale, transformOrigin: "50% 0%" }}
      >
        {/* accent hairline along the top edge */}
        <span
          aria-hidden
          className="absolute inset-x-10 top-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${project?.accent ?? "var(--shu)"}, transparent)` }}
        />
        <motion.div className="contents" style={{ visibility }}>
          {project ? <ProjectFace project={project} settle={settle} /> : <NextFace />}
        </motion.div>

        {/* darkens the card as the next one covers it */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-black"
          style={{ opacity: dim }}
        />
      </motion.article>
    </div>
  );
}

function ProjectFace({ project, settle }: { project: Project; settle: MotionValue<number> }) {
  return (
    <>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-2 right-4 select-none font-jp text-[7rem] font-bold leading-none opacity-[0.06]"
          >
            {project.kanji}
          </span>

          <motion.div style={{ scale: settle }}>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${project.title} (${project.domain})`}
              className="block"
            >
              <ProjectVisual project={project} flat />
            </a>
          </motion.div>

          <div className="relative mt-auto pt-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="font-mono text-sm text-shu">{project.index}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{project.category}</span>
              {project.status !== "Live" && <StatusBadge status={project.status} />}
            </div>
            <h3 className="mt-2 font-display text-[clamp(2.3rem,10vw,3.4rem)] leading-none tracking-[-0.01em]">
              {project.title}
            </h3>
            <p className="mt-1.5 font-jp text-xs text-muted [@media(max-height:720px)]:hidden">
              <span className="mr-2 text-ink">{project.kanji}</span>
              {project.reading}
            </p>
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/85 [@media(min-height:760px)]:line-clamp-3">{project.summary}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href={`/projects/${project.slug}`}
                className="group inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-medium text-paper"
              >
                Read the case study
                <span className="grid size-7 place-items-center rounded-full bg-shu text-white">
                  <ArrowRight size={15} aria-hidden />
                </span>
              </Link>
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-sm font-medium"
              >
                Visit site
                <ArrowUpRight size={15} aria-hidden />
              </a>
            </div>
          </div>
    </>
  );
}

/** Closing card: an empty, dashed browser window waiting for the next project. */
function NextFace() {
  const next = String(projects.length + 1).padStart(2, "0");
  return (
    <>
      <div className="overflow-hidden rounded-[20px] border border-dashed border-ink/25">
        <div className="flex items-center gap-2 border-b border-dashed border-ink/20 px-4 py-3">
          {[0, 1, 2].map((d) => (
            <span key={d} className="size-2.5 rounded-full border border-ink/30" />
          ))}
          <span className="ml-3 flex-1 truncate rounded-md border border-dashed border-ink/20 px-3 py-1 text-center font-mono text-[10px] text-muted">
            project-{next}
            <span className="ml-px inline-block h-[1.1em] w-px translate-y-[2px] animate-pulse bg-shu" />
          </span>
        </div>
        <div
          className="relative grid aspect-[2160/1418] place-items-center"
          style={{
            backgroundImage:
              "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            backgroundPosition: "center",
          }}
        >
          <span className="float font-jp text-[clamp(6rem,30vw,9rem)] font-bold leading-none text-stroke">次</span>
        </div>
      </div>

      <div className="relative mt-auto pt-5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-sm text-shu">{next}</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Up next</span>
        </div>
        <h3 className="mt-2 font-display text-[clamp(2.3rem,10vw,3.4rem)] leading-none tracking-[-0.01em]">
          What&apos;s next?
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ink/85">Number {next} is still a blank page.</p>
        <a
          href="#contact"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-medium text-paper"
        >
          Let&apos;s build it together
          <span className="grid size-7 place-items-center rounded-full bg-shu text-white">
            <ArrowRight size={15} aria-hidden />
          </span>
        </a>
      </div>
    </>
  );
}
