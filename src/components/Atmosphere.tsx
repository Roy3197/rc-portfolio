"use client";

import { useEffect, useRef } from "react";
import { skyState } from "@/lib/sky";

/**
 * Two fixed, full-screen canvases:
 *  - back:  twinkling stars, fading in as the page turns to night
 *  - front: fireflies by night (they flee the cursor),
 *           plus a tapered ink trail following the pointer
 */
type Fly = { x: number; y: number; a: number; speed: number; phase: number; vx: number; vy: number; back: boolean };
type Star = { x: number; y: number; r: number; tw: number };

export default function Atmosphere() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const back = backRef.current!;
    const front = frontRef.current!;
    const bctx = back.getContext("2d")!;
    const fctx = front.getContext("2d")!;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;

    // Loop state. The loop sleeps (no rAF scheduled) whenever there is
    // nothing to draw, and wakes on pointer movement, scroll, resize,
    // theme change or the tab becoming visible.
    let raf = 0;
    let cleared = true; // both canvases are currently blank
    let idleFrames = 0;

    // A firefly glow is the same radial gradient every frame, only its alpha
    // changes. Render it once per size and stamp it with drawImage +
    // globalAlpha instead of building ~50 gradients per frame.
    const makeGlow = (r: number) => {
      const c = document.createElement("canvas");
      const s = Math.max(2, Math.ceil(r * 2 * dpr));
      c.width = c.height = s;
      const g = c.getContext("2d")!;
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, "rgba(255, 236, 150, 1)");
      grd.addColorStop(0.25, "rgba(214, 240, 120, 0.55)");
      grd.addColorStop(1, "rgba(214, 240, 120, 0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
      return c;
    };
    let glowFront = makeGlow(14);
    let glowBack = makeGlow(8);

    const resize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      // On phones the address bar shows/hides while scrolling, which fires
      // resize with a new height. Reallocating two full-screen canvases mid-
      // scroll causes a hitch, so only grow, and only reset on a width change.
      if (!finePointer && nw === w && nh <= h) return;
      // Soft glows don't need retina sharpness on a small GPU.
      dpr = Math.min(finePointer ? 2 : 1.25, window.devicePixelRatio || 1);
      w = nw;
      h = nh;
      for (const c of [back, front]) {
        c.width = w * dpr;
        c.height = h * dpr;
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
      }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glowFront = makeGlow(14);
      glowBack = makeGlow(8);
      cleared = true; // resizing a canvas blanks it
      wake();
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const mobile = w < 768;

    const stars: Star[] = Array.from({ length: mobile ? 60 : 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(0.4, 1.5),
      tw: rand(0, Math.PI * 2),
    }));

    // ~45% of fireflies live on the back canvas (behind the page content):
    // smaller, dimmer, slower and with less scroll parallax, so they read as distant.
    const flyCount = mobile ? 16 : 52;
    const flies: Fly[] = Array.from({ length: flyCount }, (_, i) => {
      const back = i < flyCount * 0.45;
      return {
        x: rand(0, w),
        y: rand(h * 0.1, h),
        a: rand(0, Math.PI * 2),
        speed: rand(0.2, 0.6) * (back ? 0.55 : 1),
        phase: rand(0, Math.PI * 2),
        vx: 0,
        vy: 0,
        back,
      };
    });

    // pointer + ink trail
    const pointer = { x: -9999, y: -9999, active: false };
    const trail: { x: number; y: number; t: number }[] = [];
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (finePointer) trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      wake();
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = pointer.y = -9999;
    };

    // scroll parallax: particles drift against the scroll so they feel "in" the scene
    let lastScroll = window.scrollY;
    let scrollDelta = 0;
    const onScroll = () => {
      scrollDelta += window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      wake();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    const repel = (x: number, y: number, radius: number) => {
      if (!pointer.active) return [0, 0];
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > radius * radius || d2 < 1) return [0, 0];
      const d = Math.sqrt(d2);
      const f = (1 - d / radius) * 3.2;
      // push away + a little swirl
      return [(dx / d) * f - (dy / d) * f * 0.6, (dy / d) * f + (dx / d) * f * 0.6];
    };

    let shown = true;
    let time = 0;

    function wake() {
      idleFrames = 0;
      if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
    }

    function tick() {
      raf = 0;
      time += 1;
      const night = skyState.night;
      const now = performance.now();
      while (trail.length && now - trail[0].t > 380) trail.shift();

      // Nothing to draw: by day with no ink trail. Keep ticking a few frames
      // (TimeOfDay may update skyState later in this same frame), then clear
      // once and sleep until something wakes the loop.
      if (night <= 0.02 && trail.length === 0) {
        scrollDelta = 0;
        if (!cleared) {
          bctx.clearRect(0, 0, w, h);
          fctx.clearRect(0, 0, w, h);
          cleared = true;
        }
        // On phones also take both full-screen canvases out of compositing.
        if (!finePointer && shown) {
          shown = false;
          back.style.display = front.style.display = "none";
        }
        if (++idleFrames < 3) raf = requestAnimationFrame(tick);
        return;
      }
      idleFrames = 0;
      cleared = false;
      if (!shown) {
        shown = true;
        back.style.display = front.style.display = "";
      }
      raf = requestAnimationFrame(tick);
      const sd = scrollDelta;
      scrollDelta = 0;

      // ---------- back: stars ----------
      bctx.clearRect(0, 0, w, h);
      if (night > 0.02) {
        for (const s of stars) {
          const tw = 0.55 + 0.45 * Math.sin(time * 0.03 + s.tw);
          bctx.globalAlpha = night * tw;
          bctx.fillStyle = "#fff6e0";
          bctx.beginPath();
          bctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          bctx.fill();
        }
        bctx.globalAlpha = 1;
      }

      // ---------- front ----------
      fctx.clearRect(0, 0, w, h);

      if (night > 0.02) {
        fctx.globalCompositeOperation = "lighter";
        bctx.globalCompositeOperation = "lighter";
        for (const f of flies) {
          const ctx = f.back ? bctx : fctx;
          const radius = f.back ? 8 : 14;
          f.a += (Math.sin(time * 0.01 + f.phase) * 0.05);
          // distant flies barely notice the cursor
          const [rx, ry] = repel(f.x, f.y, f.back ? 70 : 130);
          const push = f.back ? 0.15 : 0.4;
          f.vx = f.vx * 0.9 + rx * push;
          f.vy = f.vy * 0.9 + ry * push;
          f.x += Math.cos(f.a) * f.speed + f.vx;
          f.y += Math.sin(f.a) * f.speed * 0.6 + f.vy - sd * (f.back ? 0.05 : 0.15);
          if (f.x < -20) f.x = w + 20;
          if (f.x > w + 20) f.x = -20;
          if (f.y < -20) f.y = h + 20;
          if (f.y > h + 20) f.y = -20;
          const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * 0.04 + f.phase));
          ctx.globalAlpha = night * pulse * (f.back ? 0.6 : 1);
          ctx.drawImage(f.back ? glowBack : glowFront, f.x - radius, f.y - radius, radius * 2, radius * 2);
        }
        fctx.globalAlpha = bctx.globalAlpha = 1;
        fctx.globalCompositeOperation = "source-over";
        bctx.globalCompositeOperation = "source-over";
      }

      // ink trail: tapered brush stroke fading over 380ms
      if (finePointer) {
        if (trail.length > 1) {
          const [r, g, b] = skyState.ink;
          fctx.lineCap = "round";
          for (let i = 1; i < trail.length; i++) {
            const a = trail[i - 1];
            const c = trail[i];
            const life = 1 - (now - c.t) / 380;
            const k = i / trail.length;
            fctx.strokeStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${0.55 * life * k})`;
            fctx.lineWidth = 1 + 6 * k * life;
            fctx.beginPath();
            fctx.moveTo(a.x, a.y);
            fctx.lineTo(c.x, c.y);
            fctx.stroke();
          }
        }
      }
    }
    wake();

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    };
    document.addEventListener("visibilitychange", onVis);
    const themeMq = window.matchMedia("(prefers-color-scheme: dark)");
    themeMq.addEventListener("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      themeMq.removeEventListener("change", wake);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <>
      <canvas ref={backRef} aria-hidden className="pointer-events-none fixed inset-0 -z-[5]" />
      <canvas ref={frontRef} aria-hidden className="pointer-events-none fixed inset-0 z-40" />
    </>
  );
}
