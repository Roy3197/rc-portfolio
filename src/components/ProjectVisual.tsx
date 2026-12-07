"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import type { Project } from "@/data/site";
import { spotArt } from "./illustrations";

/**
 * Exploded-view slices: regions of each screenshot (top/right/bottom/left
 * insets in %) that lift off the page in 3D. Depth is scaled by the CSS
 * variable --explode, which the projects gallery drives from scroll.
 */
const SLICES: Record<string, { inset: [number, number, number, number]; z: number }[]> = {
  // Depths kept small: with perspective, pieces lifted further than ~60px grow
  // and drift past the browser frame, which reads as a rendering glitch.
  musubiflow: [
    { inset: [0, 0, 91.6, 0], z: 18 }, // nav bar
    { inset: [16.5, 22, 50.5, 22], z: 48 }, // headline
    { inset: [65.5, 30.5, 27.3, 30.5], z: 34 }, // call-to-action buttons
  ],
  nanahachi: [
    { inset: [0, 0, 92.3, 0], z: 18 }, // nav bar
    { inset: [24.5, 52, 54.5, 7], z: 48 }, // "Work by day. Unwind by night."
    { inset: [14.3, 7.5, 9.3, 52], z: 30 }, // venue photo
  ],
  "practice-nihongo": [
    { inset: [0, 0, 90.8, 0], z: 18 }, // nav bar
    { inset: [29.2, 47.6, 29.8, 2.8], z: 48 }, // "Master the JLPT, one question at a time."
    { inset: [34.4, 2.8, 17, 56.6], z: 34 }, // "Try one now" quiz card
  ],
  presswyn: [
    { inset: [0, 0, 93.5, 0], z: 18 }, // nav bar
    { inset: [23.4, 50.4, 58.8, 11.4], z: 48 }, // headline
    { inset: [22.6, 25.4, 45.7, 59.8], z: 34 }, // cover mock-up
  ],
  "the-one-beauty": [
    { inset: [0, 0, 88.7, 0], z: 18 }, // nav bar
    { inset: [18.3, 66.7, 40.8, 2.8], z: 48 }, // "The ONE Beauty"
    { inset: [23.3, 6.5, 23.5, 58.8], z: 30 }, // round mirror photo
  ],
  kotodama: [
    { inset: [2.3, 82, 87.3, 1.9], z: 18 }, // logo plaque
    { inset: [30.3, 41.9, 55.6, 43.1], z: 48 }, // 言霊 title
    { inset: [47.1, 35.6, 25.6, 35.6], z: 34 }, // "Play as guest" card
  ],
};

/** Ripple + RGB split on hover, driven through the shared #ripple SVG filter. */
function RippleBox({ children, className }: { children: ReactNode; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const st = useRef({ energy: 0, raf: 0, lastX: 0, lastY: 0 });

  function run() {
    const s = st.current;
    if (s.raf) return;
    const disp = document.getElementById("ripple-disp");
    const noise = document.getElementById("ripple-noise");
    const r = document.getElementById("ripple-r");
    const b = document.getElementById("ripple-b");
    const el = boxRef.current;
    if (!disp || !noise || !r || !b || !el) return;
    el.style.filter = "url(#ripple)";
    let t = 0;
    const step = () => {
      t += 1;
      s.energy *= 0.94;
      const e = s.energy;
      disp.setAttribute("scale", (e * 16).toFixed(2));
      noise.setAttribute("baseFrequency", `${(0.006 + Math.sin(t * 0.05) * 0.002).toFixed(4)} ${(0.018 + e * 0.02).toFixed(4)}`);
      r.setAttribute("dx", (e * 3).toFixed(2));
      b.setAttribute("dx", (-e * 3).toFixed(2));
      if (e > 0.01) s.raf = requestAnimationFrame(step);
      else {
        s.raf = 0;
        el.style.filter = "";
        disp.setAttribute("scale", "0");
      }
    };
    s.raf = requestAnimationFrame(step);
  }

  // Pointer events land on the surrounding link (3D content isn't hit-tested
  // reliably), so listen there and apply the filter to this box only.
  useEffect(() => {
    const box = boxRef.current;
    const host = box?.closest<HTMLElement>("[data-ripple-host]") ?? box;
    if (!host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce) return;
      st.current.energy = 1;
      st.current.lastX = e.clientX;
      st.current.lastY = e.clientY;
      run();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduce) return;
      const s = st.current;
      const v = Math.hypot(e.clientX - s.lastX, e.clientY - s.lastY);
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.energy = Math.min(1, s.energy + v * 0.004);
      run();
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    return () => {
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
    };
  });

  return (
    <div ref={boxRef} className={className}>
      {children}
    </div>
  );
}

/**
 * flat: no 3D at all (the phone card deck). Mobile browsers mis-sort
 * translateZ layers across stacked sticky cards, so pieces of one card bleed
 * through the next; the deck renders a plain 2D visual instead.
 */
export default function ProjectVisual({
  project,
  flat = false,
  eager = false,
}: {
  project: Project;
  flat?: boolean;
  /** Load the screenshot immediately: set where it's the page's LCP image. */
  eager?: boolean;
}) {
  const style = { "--accent": project.accent } as CSSProperties;
  const Art = spotArt[project.visual];
  const slices = project.screenshot && !flat ? (SLICES[project.slug] ?? []) : [];

  return (
    <div
      style={style}
      className={flat ? "relative" : "relative [transform-style:preserve-3d] [--explode-now:max(var(--explode,0),var(--explode-hover,0))] group-hover/card:[--explode-hover:0.7]"}
    >
      <div className="overflow-hidden rounded-[20px] border border-line bg-card shadow-[0_40px_80px_-30px_rgb(0_0_0/0.45)]">
        {/* browser chrome */}
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 flex-1 truncate rounded-md bg-paper-2 px-3 py-1 text-center font-mono text-[10px] text-muted">
            {project.domain}
          </span>
        </div>
        <RippleBox className="relative aspect-[2160/1418] overflow-hidden">
          {project.screenshot ? (
            <>
              <Image
                src={project.screenshot}
                alt={`${project.title} homepage`}
                fill
                sizes="(min-width: 1024px) 680px, 92vw"
                loading={eager ? "eager" : "lazy"}
                className="object-cover object-top"
              />
              {/* the page dims a little while its pieces are lifted out */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-black"
                style={{ opacity: "calc(var(--explode-now, 0) * 0.12)" }}
              />
            </>
          ) : (
            <Screen project={project} />
          )}
        </RippleBox>
      </div>

      {/* exploded-view slices, aligned exactly over the screenshot area */}
      {slices.length > 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-px bottom-px aspect-[2160/1418] [transform-style:preserve-3d] pointer-coarse:hidden"
        >
          {slices.map((sl, i) => {
            const [t, r, b, l] = sl.inset;
            return (
              <div
                key={i}
                className="absolute inset-0 transition-[filter] duration-500"
                style={{
                  backgroundImage: `url(${project.screenshot})`,
                  backgroundSize: "100% 100%",
                  clipPath: `inset(${t}% ${r}% ${b}% ${l}% round 6px)`,
                  transform: `translateZ(calc(var(--explode-now, 0) * ${sl.z}px))`,
                  filter: `drop-shadow(0 calc(var(--explode-now, 0) * 8px) calc(var(--explode-now, 0) * 12px) rgb(0 0 0 / 0.3))`,
                  transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            );
          })}
        </div>
      )}

      {/* phone mockup floating in front */}
      {project.mobileShot && (
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-[14%] -right-[4%] hidden w-[23%] sm:block"
          style={{ transform: flat ? "rotate(4deg)" : "translateZ(150px) rotate(4deg)" }}
        >
          <div className="rounded-[22px] bg-[#111] p-[5%] shadow-[0_40px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-white/10">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[16px]">
              <Image src={project.mobileShot} alt="" fill sizes="180px" className="object-cover object-top" />
              <span className="absolute left-1/2 top-[1.6%] h-[2.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
            </div>
          </div>
        </div>
      )}

      {/* spot illustration floating far in front of the card */}
      <div
        className="pointer-events-none absolute -bottom-6 -left-3 w-[68px] sm:-bottom-10 sm:-left-12 sm:w-[clamp(96px,11vw,150px)]"
        style={flat ? undefined : { transform: "translateZ(110px)" }}
      >
        <div className="float drop-shadow-[0_24px_30px_rgb(0_0_0/0.25)]">
          <Art accent={project.accent} className="w-full" />
        </div>
      </div>

      {/* floating badge that pops out in 3D */}
      <div
        className="absolute right-3 -top-7 hidden items-center sm:flex gap-2 rounded-2xl border border-line bg-paper px-3 py-2 shadow-xl sm:-right-6"
        style={flat ? undefined : { transform: "translateZ(70px)" }}
      >
        <span
          className="grid size-9 place-items-center rounded-xl font-jp text-base font-bold text-white"
          style={{ background: project.accent }}
        >
          {project.kanji.slice(0, 1)}
        </span>
        <span className="pr-1 text-xs leading-tight">
          <span className="block font-semibold">{project.title}</span>
          <span className="text-muted">{project.category}</span>
        </span>
      </div>
    </div>
  );
}

function Screen({ project }: { project: Project }) {
  switch (project.visual) {
    case "flow":
      return <FlowScreen />;
    case "venue":
      return <VenueScreen />;
    case "quiz":
      return <QuizScreen />;
    case "cover":
      return <CoverScreen />;
    default:
      return null; // newer projects always ship with real screenshots
  }
}

const accentBg = { background: "var(--accent)" } as const;
const accentText = { color: "var(--accent)" } as const;

function FlowScreen() {
  const convos = [
    { ch: "Chat", name: "Aiko T.", msg: "Order #2041 hasn't arrived…", live: true },
    { ch: "Call", name: "+63 917 …", msg: "Incoming · routing", live: true },
    { ch: "Mail", name: "Ben Carter", msg: "Re: invoice for March" },
    { ch: "Chat", name: "Mika S.", msg: "Thanks, that worked!" },
  ];
  return (
    <div className="grid h-full grid-cols-[1.1fr_1.6fr_0.9fr] text-[10px]">
      <div className="space-y-1.5 border-r border-line p-3">
        <p className="mb-2 font-mono uppercase tracking-wider text-muted">Inbox</p>
        {convos.map((c, i) => (
          <div
            key={i}
            className={`rounded-lg p-2 ${i === 0 ? "bg-paper-2" : ""}`}
          >
            <div className="flex items-center gap-1.5">
              <span className="rounded px-1 py-px font-mono text-[8px] text-white" style={accentBg}>
                {c.ch}
              </span>
              <span className="font-semibold">{c.name}</span>
              {c.live && <span className="ml-auto size-1.5 animate-pulse rounded-full bg-[#28c840]" />}
            </div>
            <p className="mt-1 truncate text-muted">{c.msg}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 p-3">
        <div className="max-w-[80%] rounded-xl rounded-tl-sm bg-paper-2 px-3 py-2">
          Hi! My order #2041 hasn&apos;t arrived yet.
        </div>
        <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm px-3 py-2 text-white" style={accentBg}>
          Sorry about that, Aiko — checking the courier now.
        </div>
        <div className="max-w-[70%] rounded-xl rounded-tl-sm bg-paper-2 px-3 py-2">ありがとう!</div>
        <div className="mt-auto flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 text-muted">
          Type a reply…
          <span className="ml-auto rounded px-2 py-0.5 text-white" style={accentBg}>Send</span>
        </div>
      </div>
      <div className="space-y-2 border-l border-line p-3">
        <p className="font-mono uppercase tracking-wider text-muted">Agents</p>
        {["You", "Ren", "Lia"].map((a, i) => (
          <div key={a} className="flex items-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-full bg-paper-2 font-semibold">{a[0]}</span>
            <span>{a}</span>
            <span className="ml-auto font-mono text-muted">{[2, 3, 1][i]}/3</span>
          </div>
        ))}
        <div className="mt-3 rounded-lg border border-dashed p-2" style={{ borderColor: "var(--accent)" }}>
          <p className="font-semibold" style={accentText}>Auto-routing</p>
          <p className="text-muted">Next chat → Lia</p>
        </div>
      </div>
    </div>
  );
}

function VenueScreen() {
  const booked = new Set([1, 4, 5, 9, 12, 14]);
  return (
    <div className="grid h-full grid-cols-2 text-[10px]">
      <div className="flex flex-col p-4">
        <p className="font-mono uppercase tracking-wider text-muted">Day · 8 AM – 7 PM</p>
        <p className="mt-1 font-display text-2xl leading-none">Work by day.</p>
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className={`aspect-square rounded-md border ${booked.has(i) ? "border-transparent" : "border-line"}`}
              style={booked.has(i) ? accentBg : undefined}
            />
          ))}
        </div>
        <div className="mt-auto flex gap-1.5 pt-3">
          {["₱140 / hr", "₱400 / half", "₱700 / day"].map((t) => (
            <span key={t} className="rounded-full border border-line px-2 py-0.5">{t}</span>
          ))}
        </div>
      </div>
      <div className="relative flex flex-col overflow-hidden bg-[#141019] p-4 text-[#efe6d8]">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="absolute size-0.5 rounded-full bg-white/70"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 60}%` }}
          />
        ))}
        <p className="relative font-mono uppercase tracking-wider text-white/50">Night · 8 PM – 2 AM</p>
        <p className="relative mt-1 font-display text-2xl leading-none">Unwind by night.</p>
        <div className="relative mt-auto flex items-end gap-1">
          {[40, 70, 55, 90, 65, 80, 45, 60].map((h, i) => (
            <span key={i} className="w-2 rounded-t-sm" style={{ height: h * 0.45, ...accentBg, opacity: 0.55 + i * 0.05 }} />
          ))}
          <span className="ml-2 rounded-full px-2 py-1 font-semibold text-[#141019]" style={accentBg}>
            Live acoustic ♪
          </span>
        </div>
      </div>
    </div>
  );
}

function QuizScreen() {
  const options = ["げんご", "ことば", "ごがく", "ものがたり"];
  return (
    <div className="flex h-full flex-col p-4 text-[10px]">
      <div className="flex items-center gap-1.5">
        {["N5", "N4", "N3", "N2", "N1"].map((l) => (
          <span
            key={l}
            className={`rounded-full px-2 py-0.5 font-mono ${l === "N3" ? "text-white" : "border border-line text-muted"}`}
            style={l === "N3" ? accentBg : undefined}
          >
            {l}
          </span>
        ))}
        <span className="ml-auto font-mono text-muted">Kanji · 7 / 20</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-paper-2">
        <div className="h-full w-[35%] rounded-full" style={accentBg} />
      </div>
      <div className="grid flex-1 grid-cols-[1fr_1.2fr] items-center gap-4 pt-3">
        <div className="grid aspect-square place-items-center rounded-2xl border border-line bg-paper-2">
          <span className="font-jp text-6xl font-bold">言語</span>
        </div>
        <div className="space-y-1.5">
          <p className="mb-2 text-muted">Choose the correct reading</p>
          {options.map((o, i) => (
            <div
              key={o}
              className="flex items-center gap-2 rounded-lg border px-3 py-2"
              style={i === 0 ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 14%, transparent)" } : { borderColor: "var(--line)" }}
            >
              <span className="font-mono text-muted">{String.fromCharCode(65 + i)}</span>
              <span className="font-jp text-xs">{o}</span>
              {i === 0 && <span className="ml-auto font-semibold" style={accentText}>✓ Correct</span>}
            </div>
          ))}
          <p className="pt-1 text-muted">言 (gen) “say” + 語 (go) “language” → language</p>
        </div>
      </div>
    </div>
  );
}

function CoverScreen() {
  return (
    <div className="flex h-full flex-col p-4 text-[10px]">
      <div className="flex items-center gap-2 font-mono text-muted">
        <span>Trim 6 × 9 in</span>·<span>240 pages</span>·<span>Cream</span>
        <span className="ml-auto rounded px-2 py-0.5 text-white" style={accentBg}>Export PDF</span>
      </div>
      <div className="relative mt-3 flex-1">
        {/* bleed */}
        <div className="absolute inset-0 rounded-md border border-dashed border-muted/60" />
        <div className="absolute inset-[6%] grid grid-cols-[1fr_0.16fr_1fr] overflow-hidden rounded-sm shadow-lg">
          <div className="flex flex-col justify-end bg-paper-2 p-3">
            <div className="space-y-1">
              {[90, 80, 85, 60].map((w, i) => (
                <span key={i} className="block h-1 rounded-full bg-muted/30" style={{ width: `${w}%` }} />
              ))}
            </div>
            <span className="mt-3 block h-6 w-12 bg-ink/80" />
          </div>
          <div className="grid place-items-center" style={accentBg}>
            <span className="rotate-90 whitespace-nowrap font-display text-sm text-white">THE QUIET NORTH</span>
          </div>
          <div className="relative flex flex-col items-center justify-center overflow-hidden bg-[#1c2230] p-3 text-center text-white">
            <span className="absolute -right-6 -top-6 size-20 rounded-full opacity-90" style={accentBg} />
            <span className="relative font-display text-xl leading-none">The Quiet North</span>
            <span className="relative mt-1 font-mono text-[8px] tracking-[0.3em] text-white/60">A NOVEL</span>
          </div>
        </div>
        {/* guides */}
        <span className="absolute top-0 h-full border-l border-dashed" style={{ left: "calc(6% + 88% * 0.4615)", borderColor: "var(--accent)" }} />
        <span className="absolute top-0 h-full border-l border-dashed" style={{ left: "calc(6% + 88% * 0.5385)", borderColor: "var(--accent)" }} />
        <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 translate-y-full rounded bg-ink px-1.5 py-0.5 font-mono text-[8px] text-paper">
          spine 0.54 in
        </span>
      </div>
    </div>
  );
}
