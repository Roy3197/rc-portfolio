"use client";

import { useEffect, useRef } from "react";

/**
 * Custom ink cursor (fine pointers only):
 *  - a solid dot that tracks the pointer exactly
 *  - a ring that follows with lag, grows over links, and shows a label over
 *    anything marked `data-cursor="Label"`
 *  - elements marked `data-magnetic` lean toward the pointer
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let magnet: HTMLElement | null = null;

    const setState = (target: Element | null) => {
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest("a, button, [role='button'], input, textarea, select");
      if (labelled) {
        label.textContent = labelled.dataset.cursor ?? "";
        ring.dataset.mode = "label";
        dot.style.opacity = "0";
        targetScale = 2.6;
      } else if (interactive) {
        label.textContent = "";
        ring.dataset.mode = "link";
        dot.style.opacity = "";
        targetScale = 1.7;
      } else {
        label.textContent = "";
        ring.dataset.mode = "";
        dot.style.opacity = "";
        targetScale = 1;
      }
    };

    const releaseMagnet = () => {
      if (magnet) {
        magnet.style.transform = "";
        magnet = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        root.dataset.cursorVisible = "true";
      }
      const target = e.target as Element | null;
      setState(target);

      if (reduce) return;
      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== magnet) releaseMagnet();
      if (m) {
        magnet = m;
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = `translate(${dx * 0.28}px, ${dy * 0.38}px)`;
      }
      wake();
    };
    const onLeave = () => {
      visible = false;
      root.dataset.cursorVisible = "false";
      releaseMagnet();
    };
    const onDown = () => {
      targetScale *= 0.8;
      wake();
    };
    // content moves under a still pointer while scrolling, so re-check the target
    const onScroll = () => {
      if (!visible) return;
      setState(document.elementFromPoint(pos.x, pos.y));
      recheckUntil = performance.now() + 600;
      wake();
    };
    const onUp = (e: PointerEvent) => {
      setState(e.target as Element);
      wake();
    };

    // The loop sleeps once the ring has caught up with the pointer, and wakes
    // on pointer input or scroll.
    let raf = 0;
    let frames = 0;
    // Smoothed scroll (Lenis, springs) keeps content gliding under a still
    // pointer briefly after the last scroll event, so keep re-checking until then.
    let recheckUntil = 0;
    const tick = () => {
      raf = 0;
      // animated content (e.g. the horizontal gallery) can glide under a still pointer
      if (visible && ++frames % 8 === 0) setState(document.elementFromPoint(pos.x, pos.y));
      const k = reduce ? 1 : 0.18;
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      scale += (targetScale - scale) * 0.2;
      const settled =
        Math.abs(pos.x - ringPos.x) < 0.1 &&
        Math.abs(pos.y - ringPos.y) < 0.1 &&
        Math.abs(targetScale - scale) < 0.002 &&
        performance.now() > recheckUntil;
      if (settled) {
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        scale = targetScale;
      }
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      label.style.transform = `scale(${(1 / Math.max(scale, 0.01)).toFixed(3)})`;
      if (!settled) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    wake();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      releaseMagnet();
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} aria-hidden className="cursor-ring">
        <span ref={labelRef} className="cursor-label" />
      </div>
      <div ref={dotRef} aria-hidden className="cursor-dot" />
    </>
  );
}
