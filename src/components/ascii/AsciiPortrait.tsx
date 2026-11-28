"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import {
  RAMP,
  capDpr,
  monoFamily,
  monoReady,
  observeSize,
  readToken,
  runVisibleLoop,
  useReducedMotion,
} from "./motion";

const COL_PX = 7; // target cell width → columns ≈ frame width / 7
const SHIMMER_FPS = 12;
const SHIMMER_SHARE = 0.02;
const SWEEP_MS = 450;
const LINE_HEIGHT = 1.2; // cell height as a multiple of the font size

/** Percentile of a numeric array (copy is sorted). */
function percentile(values: Float32Array, p: number): number {
  const sorted = Float32Array.from(values).sort();
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

/** Waits until the DOM <img> has loaded (it may be lazy). */
function imageLoaded(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => img.addEventListener("load", () => resolve(), { once: true }));
}

/**
 * The portrait frame: the real next/image stays in the DOM underneath a canvas that
 * renders it as ASCII. Hover / keyboard focus / tap sweeps a scan line that clips the
 * canvas away to reveal the photo.
 */
export function AsciiPortrait({ priority = false, sizes }: { priority?: boolean; sizes: string }) {
  const { portrait } = site.identity;
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const setTargetRef = useRef<(revealed: boolean) => void>(() => {});
  const revealedRef = useRef(false);
  const pointerTypeRef = useRef("");
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  // Reveal sweep: progress 0 = ASCII, 1 = photo.
  useEffect(() => {
    const canvas = canvasRef.current;
    const line = lineRef.current;
    if (!canvas || !line) return;
    let progress = revealedRef.current ? 1 : 0;
    let raf = 0;
    let last = 0;

    const apply = () => {
      canvas.style.clipPath = progress > 0 ? `inset(${progress * 100}% 0 0 0)` : "";
      line.style.transform = `translateY(${progress * 100}%)`;
      line.style.opacity = progress > 0 && progress < 1 ? "1" : "0";
    };
    const step = (now: number) => {
      const dt = last ? now - last : 16;
      last = now;
      const target = revealedRef.current ? 1 : 0;
      const delta = dt / SWEEP_MS;
      progress = target > progress ? Math.min(target, progress + delta) : Math.max(target, progress - delta);
      apply();
      raf = progress === target ? 0 : requestAnimationFrame(step);
    };

    setTargetRef.current = (revealed) => {
      revealedRef.current = revealed;
      if (reduced) {
        progress = revealed ? 1 : 0;
        apply();
        return;
      }
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };
    apply();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      setTargetRef.current = () => {};
    };
  }, [reduced]);

  // ASCII rendering + idle shimmer.
  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!frame || !img || !canvas || !ctx) return;

    let disposed = false;
    const cleanups: (() => void)[] = [];
    let source: HTMLImageElement | null = null;
    let family = "";
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let base = new Uint8Array(0);
    let red = new Uint8Array(0);
    let flicker: number[] = [];
    let ink = "";
    let paper = "";
    let signal = "";

    const drawCell = (i: number, charIdx: number) => {
      const c = i % cols;
      const r = (i / cols) | 0;
      ctx.fillStyle = ink;
      ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
      if (charIdx === 0) return;
      ctx.fillStyle = red[i] ? signal : paper;
      ctx.fillText(RAMP[charIdx], (c + 0.5) * cellW, (r + 0.5) * cellH);
    };

    const layout = () => {
      const w = frame.clientWidth;
      const h = frame.clientHeight;
      if (!source || w === 0 || h === 0) return;
      const dpr = capDpr();
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(16, Math.round(w / COL_PX));
      cellW = w / cols;
      ctx.font = `100px ${family}`;
      const fontPx = (cellW * 100) / ctx.measureText("M").width;
      rows = Math.max(8, Math.round(h / (fontPx * LINE_HEIGHT)));
      cellH = h / rows;

      // Sample the photo at one pixel per cell.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return;
      offCtx.imageSmoothingQuality = "high";
      offCtx.drawImage(source, 0, 0, cols, rows);
      const px = offCtx.getImageData(0, 0, cols, rows).data;
      const n = cols * rows;
      const lum = new Float32Array(n);
      red = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const R = px[i * 4];
        const G = px[i * 4 + 1];
        const B = px[i * 4 + 2];
        // Red-weighted brightness: pushes the green grass down so skin, kit and ball read.
        lum[i] = (0.5 * R + 0.25 * G + 0.25 * B) / 255;
        red[i] = R > 70 && R > G * 2 && R > B * 1.4 ? 1 : 0;
      }
      // Local contrast (unsharp mask, 5×5 box) so the silhouette separates from the pitch.
      const sharp = new Float32Array(n);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let sum = 0;
          let k = 0;
          for (let y = Math.max(0, r - 2); y <= Math.min(rows - 1, r + 2); y++) {
            for (let x = Math.max(0, c - 2); x <= Math.min(cols - 1, c + 2); x++) {
              sum += lum[y * cols + x];
              k++;
            }
          }
          const i = r * cols + c;
          sharp[i] = 2 * lum[i] - sum / k;
        }
      }
      // Levels: night shot, so the black point sits high (dark sky and pitch drop out).
      const lo = percentile(sharp, 0.2);
      const hi = percentile(sharp, 0.99);
      base = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const v = Math.min(1, Math.max(0, (sharp[i] - lo) / Math.max(0.05, hi - lo)));
        base[i] = Math.round(v * (RAMP.length - 1));
        // Red jersey/flag cells always print something so the colour reads.
        if (red[i] && base[i] < 3) base[i] = 3;
      }
      flicker = [];

      ctx.font = `${fontPx}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        if (base[i] === 0) continue;
        const c = i % cols;
        const r = (i / cols) | 0;
        ctx.fillStyle = red[i] ? signal : paper;
        ctx.fillText(RAMP[base[i]], (c + 0.5) * cellW, (r + 0.5) * cellH);
      }
      setReady(true);
    };

    const shimmer = () => {
      if (revealedRef.current || !cols) return;
      for (const i of flicker) drawCell(i, base[i]);
      flicker = [];
      const count = Math.round(cols * rows * SHIMMER_SHARE);
      for (let k = 0; k < count; k++) {
        const i = (Math.random() * cols * rows) | 0;
        if (base[i] === 0 && !red[i]) continue; // keep the dark background calm
        flicker.push(i);
        drawCell(i, 1 + ((Math.random() * (RAMP.length - 1)) | 0));
      }
    };

    const start = async () => {
      await imageLoaded(img);
      // Same URL as the rendered <img> (same-origin, already cached) so sampling is free.
      const loader = new window.Image();
      loader.src = img.currentSrc || img.src;
      try {
        await loader.decode();
      } catch {
        return;
      }
      family = monoFamily();
      await monoReady(12);
      if (disposed) return;
      source = loader;
      ink = readToken("--ink");
      paper = readToken("--paper");
      signal = readToken("--signal");
      layout();
      cleanups.push(observeSize(frame, layout));
      if (!reduced) cleanups.push(runVisibleLoop(canvas, SHIMMER_FPS, shimmer));
    };

    // Only start sampling once the frame is near the viewport (and actually displayed).
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void start();
      },
      { rootMargin: "200px" },
    );
    io.observe(frame);

    return () => {
      disposed = true;
      io.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [reduced]);

  const reveal = (revealed: boolean) => setTargetRef.current(revealed);

  return (
    <div
      ref={frameRef}
      tabIndex={0}
      role="group"
      aria-label={site.ui.portraitLabel}
      className="relative overflow-hidden rounded-[8px] border border-line-2"
      onPointerDown={(e) => {
        pointerTypeRef.current = e.pointerType;
      }}
      onPointerEnter={(e) => e.pointerType !== "touch" && reveal(true)}
      onPointerLeave={(e) => e.pointerType !== "touch" && reveal(false)}
      // A tap ends in pointerup; a scroll starting on the frame ends in pointercancel instead.
      onPointerUp={(e) => e.pointerType === "touch" && reveal(!revealedRef.current)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal(true)}
      onBlur={(e) =>
        (pointerTypeRef.current === "touch" || !e.currentTarget.matches(":hover")) && reveal(false)
      }
    >
      <Image
        ref={imgRef}
        src={portrait.src}
        width={portrait.width}
        height={portrait.height}
        alt={portrait.alt}
        sizes={sizes}
        priority={priority}
        className="h-auto w-full"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`absolute inset-0 h-full w-full motion-safe:transition-opacity motion-safe:duration-300 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={lineRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 border-t border-signal opacity-0"
      />
    </div>
  );
}
