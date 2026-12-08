import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { profile, projects } from "@/data/site";
import { caseStudies } from "@/data/case-studies";
import Nav from "@/components/Nav";
import Contact from "@/components/Contact";
import Reveal from "@/components/Reveal";
import ProjectVisual from "@/components/ProjectVisual";
import StatusBadge from "@/components/StatusBadge";

// Every project is prerendered; unknown slugs hit notFound() below.
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

function find(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const study = caseStudies[slug];
  if (i < 0 || !study) return null;
  return { project: projects[i], study, next: projects[(i + 1) % projects.length] };
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = find(slug);
  if (!found) return {};
  const { project } = found;
  const title = `${project.title} — case study · ${profile.name}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: "article", url: `/projects/${slug}`, title, description: project.summary },
    twitter: { card: "summary_large_image", title, description: project.summary },
  };
}

function Kicker({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
      <span className="text-[var(--accent)]">{n}</span>
      <span className="inline-block h-px w-10 bg-[var(--accent)]" /> {children}
    </p>
  );
}

// Everything on this page depends on the slug, so there's no URL-independent
// shell worth showing first. Every case study is prerendered at build time
// (generateStaticParams), so letting navigation wait for it costs almost nothing.
export const instant = false;

export default async function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const found = find(slug);
  if (!found) notFound();
  const { project, study, next } = found;
  const style = { "--accent": project.accent } as CSSProperties;

  return (
    <>
      <Nav />
      <main style={style} className="relative overflow-x-clip">
        {/* ---------- hero ---------- */}
        <section className="relative mx-auto max-w-7xl px-4 pt-32 sm:px-8 sm:pt-40">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-6 right-[-4vw] -z-10 select-none font-jp text-[clamp(12rem,34vw,30rem)] font-bold leading-none text-[var(--accent)] opacity-[0.09]"
          >
            {project.kanji}
          </span>

          <Reveal>
            <Link
              href="/#work"
              className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-shu"
            >
              <ArrowLeft size={14} aria-hidden className="transition-transform group-hover:-translate-x-1" />
              All work
            </Link>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-sm text-[var(--accent)]">{project.index}</span>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">{project.category}</span>
              <StatusBadge status={project.status} />
            </div>
            <h1 className="mt-4 font-display text-[clamp(3.4rem,9vw,8.5rem)] leading-[0.9] tracking-[-0.02em]">
              {project.title}
            </h1>
            <p className="mt-4 font-jp text-sm text-muted">
              <span className="mr-2 text-ink">{project.kanji}</span>
              {project.reading}
            </p>
            {project.statusNote && (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-muted">{project.statusNote}</p>
            )}
          </Reveal>

          <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_0.75fr]">
            <Reveal delay={0.1}>
              <p className="text-[clamp(1.15rem,1.7vw,1.45rem)] leading-relaxed">{study.overview}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <dl className="space-y-6 border-t border-line pt-6 text-sm lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                {study.role && (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">Role</dt>
                    <dd className="mt-1.5">{study.role}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">Stack</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {project.stack.map((s) => (
                      <span key={s} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
                    {project.status === "Client preview" ? "Preview site" : "Live site"}
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 border-b border-ink pb-0.5 font-medium transition-colors hover:border-shu hover:text-shu"
                    >
                      {project.domain}
                      <ArrowUpRight size={15} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </section>

        {/* ---------- the product ---------- */}
        <section className="mx-auto mt-24 max-w-5xl px-8 pb-16 sm:px-16 sm:mt-32">
          <Reveal y={60}>
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-[10%] -z-10 rounded-full opacity-40 blur-3xl"
                style={{ background: `radial-gradient(closest-side, ${project.accent}, transparent)` }}
              />
              <a href={project.url} target="_blank" rel="noreferrer" data-cursor="Visit" aria-label={`Open ${project.title}`} className="block">
                <ProjectVisual project={project} eager />
              </a>
            </div>
          </Reveal>
        </section>

        {study.why && (
          <section className="mx-auto mt-24 max-w-3xl px-4 sm:px-8">
            <Reveal>
              <Kicker n="00">Why it exists</Kicker>
              <p className="mt-6 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.2]">{study.why}</p>
            </Reveal>
          </section>
        )}

        {/* ---------- how it's built ---------- */}
        <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-8">
          <Reveal>
            <Kicker n="01">How it&apos;s built</Kicker>
          </Reveal>
          <ol className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {study.built.map((b, i) => (
              <Reveal key={b.title} delay={(i % 2) * 0.08}>
                <li className="flex gap-5 border-t border-line pt-6">
                  <span className="font-mono text-xs text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-2xl leading-tight">{b.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{b.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* ---------- hard problems ---------- */}
        <section className="mx-auto mt-32 max-w-7xl px-4 sm:px-8">
          <Reveal>
            <Kicker n="02">Hard problems</Kicker>
          </Reveal>
          <div className="mt-10 space-y-8">
            {study.problems.map((p) => (
              <Reveal key={p.title}>
                <article className="relative overflow-hidden rounded-[28px] border border-line bg-card/70 p-7 backdrop-blur-sm sm:p-10">
                  <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[var(--accent)]" />
                  <h3 className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-none">{p.title}</h3>
                  <div className="mt-8 grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">The problem</p>
                      <p className="mt-3 leading-relaxed text-ink/80">{p.problem}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--accent)]">The solution</p>
                      <p className="mt-3 leading-relaxed">{p.solution}</p>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- by the numbers ---------- */}
        <section className="mx-auto mt-32 max-w-7xl px-4 sm:px-8">
          <Reveal>
            <Kicker n="03">By the numbers</Kicker>
          </Reveal>
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-line bg-line lg:grid-cols-4">
            {study.numbers.map((n, i) => (
              <Reveal key={n.label} delay={i * 0.06} className="bg-paper">
                <div className="flex flex-col-reverse p-6 sm:p-8">
                  <dt className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{n.label}</dt>
                  <dd className="font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-none text-[var(--accent)]">{n.value}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </section>

        {/* ---------- next project ---------- */}
        <section className="mx-auto mb-8 mt-36 max-w-7xl px-4 sm:px-8">
          <Link
            href={`/projects/${next.slug}`}
            data-cursor="Next"
            className="group relative block overflow-hidden rounded-[32px] border border-line p-8 sm:p-14"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-10 right-4 select-none font-jp text-[clamp(8rem,20vw,16rem)] font-bold leading-none opacity-[0.1] transition-transform duration-700 group-hover:-translate-x-4"
              style={{ color: next.accent }}
            >
              {next.kanji}
            </span>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">Next project · {next.index}</p>
            <p className="mt-4 flex items-center gap-5 font-display text-[clamp(2.8rem,7vw,6rem)] leading-none">
              {next.title}
              <ArrowRight
                aria-hidden
                className="size-[0.6em] shrink-0 transition-transform duration-500 group-hover:translate-x-3"
                style={{ color: next.accent }}
              />
            </p>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-muted">{next.category}</p>
          </Link>
        </section>
      </main>
      <Contact />
    </>
  );
}
