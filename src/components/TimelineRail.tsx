"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./ascii/motion";

/** Viewport line (fraction of its height) that the tip of the progress fill tracks. */
const ANCHOR = 0.6;

/**
 * Scroll-links the experience rail. Children render the markup: `[data-node]` dots and
 * one `[data-fill]` per segment between consecutive nodes. The fill's tip follows a fixed
 * line in the viewport, and each node is marked `data-passed` once the fill reaches it.
 * The passive scroll listener is attached only while the section is near the viewport and
 * coalesced to one update per animation frame. Reduced motion: no listener; CSS shows the
 * rail fully filled.
 */
export function TimelineRail({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-node]"));
    const fills = Array.from(root.querySelectorAll<HTMLElement>("[data-fill]"));
    const reset = () => {
      fills.forEach((f) => (f.style.scale = ""));
      nodes.forEach((n) => delete n.dataset.passed);
    };
    if (reduced) {
      reset();
      return;
    }

    let raf = 0;
    let listening = false;
    const update = () => {
      raf = 0;
      const anchor = window.innerHeight * ANCHOR;
      // All reads first, then all writes.
      const ys = nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      ys.forEach((y, i) => (nodes[i].dataset.passed = String(anchor >= y)));
      fills.forEach((f, i) => {
        const span = ys[i + 1] - ys[i];
        const v = span > 0 ? Math.min(1, Math.max(0, (anchor - ys[i]) / span)) : 0;
        f.style.scale = `1 ${v}`;
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        listen(entries[entries.length - 1].isIntersecting);
        schedule(); // also settles the final state when leaving
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      listen(false);
      if (raf) cancelAnimationFrame(raf);
      reset();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="relative">
      {children}
    </div>
  );
}
