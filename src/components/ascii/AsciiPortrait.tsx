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

/** Palette slots (indexes into the token palette read at runtime). */
const TONE = { blank: 0, dim: 1, muted: 2, paper: 3, signal: 4 } as const;
/** Cell classes. */
const KIND = { background: 0, turf: 1, subject: 2, red: 3 } as const;
const DARK_MAX = 28; // max channel below this = night sky / unlit background
/**
 * 1×1 transparent GIF used as the image placeholder: looks the same as no placeholder,
 * but stops next/image's dev-only "LCP image without priority" warning. The hero
 * portrait is the desktop LCP yet deliberately lazy, so phones (where it is hidden)
 * never download it.
 */
const CLEAR_PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Percentile of a numeric array (copy is sorted). */
function percentile(values: Float32Array, p: number): number {
  const sorted = Float32Array.from(values).sort();
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

/** Stable per-cell noise in [0, 1) for the turf texture. */
function hash(c: number, r: number): number {
  const s = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Maps one sampled RGBA pixel per cell to a glyph + tone. Cells are classified so the
 * player reads at thumbnail size: unlit background → blank; turf (green-dominant) →
 * sparse dim texture; red kit/flag → signal; everything else is the subject, drawn with
 * a minimum density (dark kit = muted dense glyphs, bright skin/ball = paper). The
 * subject's silhouette is then outlined with strokes following a Sobel gradient.
 * `aspect` = cell height / cell width, so stroke directions match the picture.
 */
function toAscii(
  px: Uint8ClampedArray,
  cols: number,
  rows: number,
  aspect: number,
): { chars: string[]; tone: Uint8Array } {
  const n = cols * rows;
  const kind = new Uint8Array(n);
  const lum = new Float32Array(n);
  const dark = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const R = px[i * 4];
    const G = px[i * 4 + 1];
    const B = px[i * 4 + 2];
    lum[i] = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
    if (R > 70 && R > G * 2 && R > B * 1.4) kind[i] = KIND.red;
    else if (Math.max(R, G, B) < DARK_MAX) {
      kind[i] = KIND.background;
      dark[i] = 1;
    }
    // Lit turf runs from green to (distant, sodium-lit) yellow-green; bright yellow
    // (the linesman's flag) is excluded by the brightness cap.
    else if (lum[i] < 0.5 && G >= R * 0.85 && G > B * 1.5) kind[i] = KIND.turf;
    else kind[i] = KIND.subject;
  }

  // The navy kit is as black as the night sky, so colour can't separate them.
  // Kit candidates: black cells below the horizon (first row that is mostly turf), and
  // turf much darker than its row's typical turf (socks/shorts only partly cover a
  // cell). Candidates count only when connected to the lit subject, so stray shadows on
  // the pitch stay turf. Above the horizon, black cells enclosed by subject on both
  // sides (between the jersey stripes, inside the torso) are kit too.
  let horizon = rows;
  for (let r = 0; r < rows && horizon === rows; r++) {
    let turf = 0;
    for (let c = 0; c < cols; c++) if (kind[r * cols + c] === KIND.turf) turf++;
    if (turf >= cols * 0.4) horizon = r;
  }
  const candidate = new Uint8Array(n);
  for (let r = horizon; r < rows; r++) {
    const rowTurf = new Float32Array(cols);
    let count = 0;
    for (let c = 0; c < cols; c++) {
      if (kind[r * cols + c] === KIND.turf) rowTurf[count++] = lum[r * cols + c];
    }
    const median = count ? percentile(rowTurf.subarray(0, count), 0.5) : 0;
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (dark[i] || (kind[i] === KIND.turf && lum[i] < median * 0.55)) candidate[i] = 1;
    }
  }
  const isSubject = (c: number, r: number) =>
    c >= 0 && r >= 0 && c < cols && r < rows && kind[r * cols + c] >= KIND.subject;
  const near = (c: number, r: number, dc: number, dr: number, reach: number) => {
    for (let k = 1; k <= reach; k++) if (isSubject(c + dc * k, r + dr * k)) return true;
    return false;
  };
  const kit = new Uint8Array(n);
  for (let r = 0; r < horizon; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (
        dark[i] &&
        ((near(c, r, -1, 0, 3) && near(c, r, 1, 0, 3)) ||
          (near(c, r, 0, -1, 2) && near(c, r, 0, 1, 2)))
      ) {
        kit[i] = 1;
      }
    }
  }
  // Flood from the subject (8-connected) through the candidates.
  const queue: number[] = [];
  for (let i = 0; i < n; i++) if (kind[i] >= KIND.subject || kit[i]) queue.push(i);
  while (queue.length) {
    const i = queue.pop()!;
    const c = i % cols;
    const r = (i / cols) | 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
        const j = rr * cols + cc;
        if (candidate[j] && !kit[j]) {
          kit[j] = 1;
          queue.push(j);
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (!kit[i]) continue;
    kind[i] = KIND.subject;
    dark[i] = 1; // drawn as dark kit
  }

  // Levels over the lit subject only, so skin, hair and ball span the bright ramp.
  const litLum = lum.filter((_, i) => kind[i] >= KIND.subject && !dark[i]);
  const lo = litLum.length ? percentile(litLum, 0.05) : 0;
  const hi = litLum.length ? percentile(litLum, 0.97) : 1;

  const chars = new Array<string>(n).fill(" ");
  const tone = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = (i / cols) | 0;
    if (kind[i] === KIND.turf) {
      const h = hash(c, r);
      const p = 0.1 + lum[i] * 0.6;
      if (h < p) {
        chars[i] = h < p * 0.25 ? "," : ".";
        tone[i] = TONE.dim;
      }
    } else if (kind[i] >= KIND.subject) {
      const s = dark[i] ? 0 : Math.min(1, Math.max(0, (lum[i] - lo) / Math.max(0.05, hi - lo)));
      if (kind[i] === KIND.red) {
        chars[i] = RAMP[6 + Math.round(s * 3)];
        tone[i] = TONE.signal;
      } else if (s < 0.35) {
        // Dark kit: dense but muted, so the body keeps its mass.
        chars[i] = hash(c, r) < 0.5 ? "#" : "%";
        tone[i] = TONE.muted;
      } else {
        chars[i] = RAMP[6 + Math.round(((s - 0.35) / 0.65) * 3)]; // "*" … "@"
        tone[i] = TONE.paper;
      }
    }
  }

  // Outline: subject cells on the silhouette edge become strokes along the edge.
  const inside = (c: number, r: number) => {
    const cc = Math.min(cols - 1, Math.max(0, c));
    const rr = Math.min(rows - 1, Math.max(0, r));
    return kind[rr * cols + cc] >= KIND.subject ? 1 : 0;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (kind[i] < KIND.subject) continue;
      const gx =
        inside(c + 1, r - 1) + 2 * inside(c + 1, r) + inside(c + 1, r + 1) -
        inside(c - 1, r - 1) - 2 * inside(c - 1, r) - inside(c - 1, r + 1);
      const gy =
        inside(c - 1, r + 1) + 2 * inside(c, r + 1) + inside(c + 1, r + 1) -
        inside(c - 1, r - 1) - 2 * inside(c, r - 1) - inside(c + 1, r - 1);
      if (gx === 0 && gy === 0) continue;
      const ax = Math.abs(gx);
      const ay = Math.abs(gy) / aspect; // per-pixel slope
      let stroke: string;
      if (ay > ax * 2.4) stroke = gy > 0 ? "-" : "_";
      else if (ax > ay * 2.4) stroke = "|";
      else stroke = gx * gy > 0 ? "/" : "\\";
      chars[i] = stroke;
      if (tone[i] === TONE.muted) tone[i] = TONE.paper;
    }
  }
  return { chars, tone };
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
export function AsciiPortrait({
  fetchPriority,
  sizes,
}: {
  /** Raises the fetch priority without preloading; the image itself stays lazy. */
  fetchPriority?: "high";
  sizes: string;
}) {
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
    let chars: string[] = [];
    let tone: Uint8Array = new Uint8Array(0);
    let flicker: number[] = [];
    let palette: string[] = [];

    const drawCell = (i: number, ch: string) => {
      const c = i % cols;
      const r = (i / cols) | 0;
      ctx.fillStyle = palette[TONE.blank];
      ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
      if (tone[i] === TONE.blank) return;
      ctx.fillStyle = palette[tone[i]];
      ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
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
      ({ chars, tone } = toAscii(offCtx.getImageData(0, 0, cols, rows).data, cols, rows, cellH / cellW));
      flicker = [];

      ctx.font = `${fontPx}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = palette[TONE.blank];
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < chars.length; i++) {
        if (tone[i] === TONE.blank) continue;
        ctx.fillStyle = palette[tone[i]];
        ctx.fillText(chars[i], ((i % cols) + 0.5) * cellW, (((i / cols) | 0) + 0.5) * cellH);
      }
      setReady(true);
    };

    const shimmer = () => {
      if (revealedRef.current || !cols) return;
      for (const i of flicker) drawCell(i, chars[i]);
      flicker = [];
      const count = Math.round(cols * rows * SHIMMER_SHARE);
      for (let k = 0; k < count; k++) {
        const i = (Math.random() * cols * rows) | 0;
        // Only the subject shimmers; background and turf stay calm.
        if (tone[i] < TONE.muted) continue;
        flicker.push(i);
        drawCell(i, RAMP[4 + ((Math.random() * (RAMP.length - 4)) | 0)]);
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
      // Indexed by TONE.
      palette = ["--ink", "--ascii-dim", "--paper-2", "--paper", "--signal"].map(readToken);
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
        fetchPriority={fetchPriority}
        placeholder={CLEAR_PLACEHOLDER}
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
