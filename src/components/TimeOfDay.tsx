"use client";

import { useEffect } from "react";
import { computeSky } from "@/lib/sky";

// Drives the dawn → night colour journey from the page scroll position by
// writing CSS custom properties on <html>. Updates are rAF-throttled and
// quantised so we only touch styles when the colour visibly changes.
export default function TimeOfDay() {
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    let frame = 0;
    let last = -1;
    let lastDark: boolean | null = null;

    const apply = () => {
      frame = 0;
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      const p = Math.round(Math.min(1, Math.max(0, window.scrollY / max)) * 400) / 400;
      if (p === last && mq.matches === lastDark) return;
      last = p;
      lastDark = mq.matches;
      const vars = computeSky(p, mq.matches);
      for (const k in vars) root.style.setProperty(k, vars[k]);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
    };
  }, []);

  return null;
}
