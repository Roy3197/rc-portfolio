"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { profile } from "@/data/site";
import LogoMark from "./LogoMark";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        className="h-[2px] origin-left bg-shu"
        style={{ scaleX: progress }}
        aria-hidden
      />
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
        <a
          href="#top"
          className="group flex items-center gap-3 rounded-full border border-line bg-paper/70 p-1.5 backdrop-blur-md sm:pr-4"
        >
          <LogoMark shape="circle" className="size-8 transition-transform duration-500 group-hover:rotate-[360deg]" />
          <span className="sr-only sm:hidden">{profile.name}</span>
          <span className="hidden text-sm font-medium sm:inline">{profile.name}</span>
        </a>
        <ul className="flex items-center gap-1 rounded-full border border-line bg-paper/70 p-1 text-sm backdrop-blur-md">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                data-magnetic
                className="block rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-ink hover:text-paper sm:px-4"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
