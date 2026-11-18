"use client";

import { useEffect, useRef } from "react";
import { skyState } from "@/lib/sky";

/**
 * Two fixed, full-screen canvases:
 *  - back:  twinkling stars, fading in as the page turns to night
 *  - front: sakura petals by day, fireflies by night (both flee the cursor),
 *           plus a tapered ink trail following the pointer
 */
type Petal = { x: number; y: number; vx: number; vy: number; s: number; rot: number; vr: number; flip: number; vf: number; tint: number };
type Fly = { x: number; y: number; a: number; speed: number; phase: number; vx: number; vy: number };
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
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      for (const c of [back, front]) {
        c.width = w * dpr;
        c.height = h * dpr;
        c.style.width = `${w}px`;
        c.style.height = `${h}px`;
      }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const mobile = w < 768;

    const stars: Star[] = Array.from({ length: mobile ? 70 : 160 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(0.4, 1.5),
      tw: rand(0, Math.PI * 2),
    }));

    const newPetal = (anywhere: boolean): Petal => ({
      x: anywhere ? rand(-40, w) : rand(-120, w * 0.7),
      y: anywhere ? rand(-40, h) : rand(-60, -20),
      vx: rand(0.35, 1.0),
      vy: rand(0.45, 1.1),
      s: rand(5, 11),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.03, 0.03),
      flip: rand(0, Math.PI * 2),
      vf: rand(0.02, 0.06),
      tint: Math.random(),
    });
    const petals: Petal[] = Array.from({ length: mobile ? 16 : 36 }, () => newPetal(true));

    const flies: Fly[] = Array.from({ length: mobile ? 14 : 30 }, () => ({
      x: rand(0, w),
      y: rand(h * 0.15, h),
      a: rand(0, Math.PI * 2),
      speed: rand(0.2, 0.6),
      phase: rand(0, Math.PI * 2),
      vx: 0,
      vy: 0,
    }));

    // pointer + ink trail
    const pointer = { x: -9999, y: -9999, active: false };
    const trail: { x: number; y: number; t: number }[] = [];
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (finePointer) trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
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

    const drawPetal = (p: Petal, alpha: number) => {
      fctx.save();
      fctx.translate(p.x, p.y);
      fctx.rotate(p.rot);
      fctx.scale(1, Math.cos(p.flip)); // tumbling in 3D
      const g = p.tint;
      fctx.fillStyle = `rgba(${246 - g * 6}, ${178 + g * 40}, ${192 + g * 30}, ${alpha})`;
      const s = p.s;
      fctx.beginPath();
      fctx.moveTo(0, -s);
      fctx.bezierCurveTo(s * 0.9, -s * 0.8, s * 0.8, s * 0.6, 0, s);
      fctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.8, 0, -s);
      fctx.fill();
      // notch line
      fctx.strokeStyle = `rgba(226, 120, 140, ${alpha * 0.5})`;
      fctx.lineWidth = 0.8;
      fctx.beginPath();
      fctx.moveTo(0, -s * 0.9);
      fctx.lineTo(0, s * 0.3);
      fctx.stroke();
      fctx.restore();
    };

    let raf = 0;
    let running = true;
    let time = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!running) return;
      time += 1;
      const night = skyState.night;
      const day = 1 - night;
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

      if (day > 0.02) {
        for (const p of petals) {
          const [rx, ry] = repel(p.x, p.y, 150);
          p.x += p.vx + Math.sin(time * 0.012 + p.flip) * 0.5 + rx;
          p.y += p.vy - sd * 0.35 + ry;
          p.rot += p.vr + rx * 0.02;
          p.flip += p.vf;
          if (p.y > h + 30 || p.x > w + 40) Object.assign(p, newPetal(false));
          else if (p.y < -40) {
            // scrolled past the top: re-enter from below so they never bunch up
            Object.assign(p, newPetal(true));
            p.y = h + rand(10, 80);
          }
          drawPetal(p, 0.85 * day);
        }
      }

      if (night > 0.02) {
        fctx.globalCompositeOperation = "lighter";
        for (const f of flies) {
          f.a += (Math.sin(time * 0.01 + f.phase) * 0.05);
          const [rx, ry] = repel(f.x, f.y, 130);
          f.vx = f.vx * 0.9 + rx * 0.4;
          f.vy = f.vy * 0.9 + ry * 0.4;
          f.x += Math.cos(f.a) * f.speed + f.vx;
          f.y += Math.sin(f.a) * f.speed * 0.6 + f.vy - sd * 0.15;
          if (f.x < -20) f.x = w + 20;
          if (f.x > w + 20) f.x = -20;
          if (f.y < -20) f.y = h + 20;
          if (f.y > h + 20) f.y = -20;
          const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * 0.04 + f.phase));
          const a = night * pulse;
          const grd = fctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14);
          grd.addColorStop(0, `rgba(255, 236, 150, ${a})`);
          grd.addColorStop(0.25, `rgba(214, 240, 120, ${a * 0.55})`);
          grd.addColorStop(1, "rgba(214, 240, 120, 0)");
          fctx.fillStyle = grd;
          fctx.beginPath();
          fctx.arc(f.x, f.y, 14, 0, Math.PI * 2);
          fctx.fill();
        }
        fctx.globalCompositeOperation = "source-over";
      }

      // ink trail: tapered brush stroke fading over 380ms
      if (finePointer) {
        const now = performance.now();
        while (trail.length && now - trail[0].t > 380) trail.shift();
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
    };
    raf = requestAnimationFrame(tick);

    const onVis = () => {
      running = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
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
