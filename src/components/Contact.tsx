import { profile } from "@/data/site";
import Reveal from "./Reveal";
import FlyingCrane from "./FlyingCrane";
import Lanterns from "./Lanterns";
import { ArrowUpRight } from "lucide-react";
import { socialIcon } from "./icons";

// fillScreen: used when a Shoji sits right above the footer. Those doors only
// finish opening once their spacer scrolls fully past the top, so the footer
// must be at least one screen tall or the page ends with the doors still ajar.
export default function Contact({ fillScreen = false }: { fillScreen?: boolean }) {
  return (
    <footer
      id="contact"
      className={`relative overflow-hidden border-t border-line ${fillScreen ? "flex min-h-lvh flex-col justify-end" : ""}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[0.18em] right-[-0.05em] select-none font-jp text-[clamp(14rem,40vw,36rem)] font-bold leading-none text-shu opacity-[0.08]"
      >
        縁
      </span>
      <Lanterns />
      <FlyingCrane />
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-44 sm:px-8 sm:pt-56">
        <Reveal>
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
            <span className="inline-block h-px w-10 bg-shu" /> Contact
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-8 font-display text-[clamp(3.2rem,10vw,9.5rem)] leading-[0.9] tracking-[-0.02em]">
            Let&apos;s build
            <br />
            something <span className="italic text-shu">together.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <a
            href={`mailto:${profile.email}`}
            data-magnetic
            data-crane-perch
            className="group mt-12 inline-flex items-center gap-4 rounded-full bg-ink py-3 pl-7 pr-3 text-lg text-paper transition-transform hover:-translate-y-1"
          >
            {profile.email}
            <span className="grid size-10 place-items-center rounded-full bg-shu text-white transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden />
            </span>
          </a>
        </Reveal>

        <div className="mt-28 flex flex-col gap-6 border-t border-line pt-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {profile.name}
            {profile.location && ` · ${profile.location}`}
          </p>
          <ul className="flex gap-3">
            {profile.socials.map((s) => {
              const Icon = socialIcon[s.label];
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    data-magnetic
                    className="group inline-flex items-center gap-2 rounded-full border border-line py-1.5 pl-2.5 pr-3 text-ink/80 transition-colors hover:border-shu hover:text-shu"
                  >
                    {Icon && <Icon size={16} />}
                    {s.label}
                    <ArrowUpRight
                      size={14}
                      aria-hidden
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
