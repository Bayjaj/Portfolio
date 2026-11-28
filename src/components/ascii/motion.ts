"use client";

import { useSyncExternalStore } from "react";

/** Brightness ramp shared by the ASCII effects (dark → bright). */
export const RAMP = " .:-=+*#%@";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void): () => void {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Live `prefers-reduced-motion: reduce`. Reports `false` during SSR/hydration so the
 * server markup (final, static text) is what hydrates; effects re-run when it flips.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/**
 * Runs `onFrame` at most `fps` times per second while `el` is on screen and the tab
 * is visible. Returns a cleanup that cancels the rAF and disconnects everything.
 */
export function runVisibleLoop(
  el: Element,
  fps: number,
  onFrame: (now: number) => void,
): () => void {
  const interval = 1000 / fps;
  let raf = 0;
  let last = -Infinity;
  let onScreen = false;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < interval - 1) return;
    // Keep cadence stable; after a long pause (or a frame just inside the 1 ms
    // tolerance) restart the cadence from now.
    last = elapsed >= interval && elapsed < interval * 4 ? now - (elapsed % interval) : now;
    onFrame(now);
  };

  const sync = () => {
    const shouldRun = onScreen && !document.hidden;
    if (shouldRun && !raf) {
      last = -Infinity;
      raf = requestAnimationFrame(tick);
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const io = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    sync();
  });
  io.observe(el);
  document.addEventListener("visibilitychange", sync);

  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
}

/** Calls `onResize` (coalesced to one call per animation frame) when `el` changes size. */
export function observeSize(el: Element, onResize: () => void): () => void {
  let raf = 0;
  const ro = new ResizeObserver(() => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      onResize();
    });
  });
  ro.observe(el);
  return () => {
    ro.disconnect();
    if (raf) cancelAnimationFrame(raf);
  };
}

/** Reads a CSS custom property from :root (e.g. `--paper`). */
export function readToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

let colorCtx: CanvasRenderingContext2D | null = null;

/** Parses any CSS color string into [r, g, b] (0–255). */
export function parseColor(css: string): [number, number, number] {
  colorCtx ??= document.createElement("canvas").getContext("2d");
  if (!colorCtx) return [0, 0, 0];
  colorCtx.fillStyle = "#000";
  colorCtx.fillStyle = css;
  const v = String(colorCtx.fillStyle);
  if (v.startsWith("#")) {
    return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
  }
  const m = v.match(/[\d.]+/g) ?? ["0", "0", "0"];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

/** The page's loaded mono family (JetBrains Mono via next/font), for canvas text. */
export function monoFamily(): string {
  const v = getComputedStyle(document.body).getPropertyValue("--font-jetbrains").trim();
  return v ? `${v}, ui-monospace, monospace` : "ui-monospace, monospace";
}

/** Resolves once the mono face is usable for canvas text at the given size. */
export async function monoReady(sizePx: number): Promise<string> {
  const family = monoFamily();
  const font = `${sizePx}px ${family}`;
  try {
    await document.fonts.load(font);
    await document.fonts.ready;
  } catch {
    // Fall back to whatever is available.
  }
  return font;
}

export function capDpr(): number {
  return Math.min(window.devicePixelRatio || 1, 2);
}
