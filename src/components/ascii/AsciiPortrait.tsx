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
const BLINK_MS = 150;
const BLINK_EVERY_MS = [4000, 6000] as const;

/** Palette slots (indexes into the token palette read at runtime). */
const TONE = { blank: 0, dim: 1, muted: 2, paper: 3, signal: 4 } as const;

// Smiley geometry, in units of the face radius R (y grows downwards).
const RIM = 0.1; // half-thickness of the outline
const EYE = { x: 0.34, y: -0.22, rx: 0.085, ry: 0.2 };
const SMILE = { y: -0.02, r: 0.56, half: 0.07, from: 0.42, corner: 0.2 };
const LIGHT = (() => {
  const v = [-0.55, -0.6, 0.58];
  const l = Math.hypot(v[0], v[1], v[2]);
  return v.map((c) => c / l);
})();

/**
 * 1×1 transparent GIF used as the image placeholder: looks the same as no placeholder,
 * but stops next/image's dev-only "LCP image without priority" warning.
 */
const CLEAR_PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Stable per-cell noise in [0, 1). */
function hash(c: number, r: number): number {
  const s = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

type Cells = { chars: string[]; tone: Uint8Array };

/**
 * Draws the smiley into a cols × rows grid (cell size cellW × cellH px): a rim built from
 * the ramp, densest mid-stroke and lit from the upper left; faint sphere shading inside;
 * two eyes and a wide smile in paper, with signal only at the smile's corners.
 * Returns the open-eyed and blinking grids plus the indexes of the eye cells.
 */
function drawSmiley(cols: number, rows: number, cellW: number, cellH: number) {
  const n = cols * rows;
  const open: Cells = { chars: new Array<string>(n).fill(" "), tone: new Uint8Array(n) };
  const closed: Cells = { chars: new Array<string>(n).fill(" "), tone: new Uint8Array(n) };
  const eyeCells: number[] = [];
  const w = cols * cellW;
  const h = rows * cellH;
  const R = Math.min(w, h) * 0.43;
  const set = (g: Cells, i: number, ch: string, t: number) => {
    g.chars[i] = ch;
    g.tone[i] = t;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = ((c + 0.5) * cellW - w / 2) / R;
      const y = ((r + 0.5) * cellH - h / 2) / R;
      const d = Math.hypot(x, y);

      // Background shading (what an eye cell shows while blinking, too).
      let bgCh = " ";
      let bgTone: number = TONE.blank;
      if (d < 1 - RIM) {
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const lam = Math.max(0, x * LIGHT[0] + y * LIGHT[1] + nz * LIGHT[2]);
        if (lam > 0.45 && hash(c, r) < (lam - 0.45) * 0.8) {
          bgCh = lam > 0.8 ? ":" : ".";
          bgTone = TONE.dim;
        }
      }

      const rim = 1 - Math.abs(d - 1) / RIM;
      const ex = (Math.abs(x) - EYE.x) / EYE.rx;
      const ey = (y - EYE.y) / EYE.ry;
      const eye = ex * ex + ey * ey;
      const sx = x;
      const sy = y - SMILE.y;
      const theta = Math.atan2(sy, sx);
      const smile = 1 - Math.abs(Math.hypot(sx, sy) - SMILE.r) / SMILE.half;

      if (eye < 1) {
        const ch = eye < 0.45 ? "@" : hash(c, r) < 0.5 ? "#" : "%";
        set(open, i, ch, TONE.paper);
        eyeCells.push(i);
        // Blink: the eye's middle row becomes a dash; the rest shows the face behind it.
        const midRow = Math.abs((r + 0.5) * cellH - (h / 2 + EYE.y * R)) <= cellH / 2;
        if (midRow) set(closed, i, "-", TONE.paper);
        else set(closed, i, bgCh, bgTone);
        continue;
      }
      if (smile > 0 && theta > SMILE.from && theta < Math.PI - SMILE.from) {
        const corner = theta < SMILE.from + SMILE.corner || theta > Math.PI - SMILE.from - SMILE.corner;
        const ch = smile > 0.55 ? "@" : hash(c, r) < 0.5 ? "#" : "*";
        set(open, i, ch, corner ? TONE.signal : TONE.paper);
      } else if (rim > 0) {
        const lit = 0.5 - 0.5 * ((x + y) / (d * Math.SQRT2)); // 1 at upper left, 0 at lower right
        const v = rim * (0.35 + 0.65 * lit);
        set(open, i, RAMP[3 + Math.round(v * 6)], v > 0.28 ? TONE.paper : TONE.muted);
      } else {
        set(open, i, bgCh, bgTone);
      }
      set(closed, i, open.chars[i], open.tone[i]);
    }
  }
  return { open, closed, eyeCells };
}

/**
 * The portrait frame: an ASCII smiley drawn on canvas over the real next/image. The photo
 * stays transparent (and so is never the LCP element) until hover / keyboard focus / tap
 * sweeps a scan line down the canvas to reveal it. The reveal is one-way: once revealed
 * it stays for the rest of the page session. Renders the frame and the hint line.
 */
export function AsciiPortrait({ sizes }: { sizes: string }) {
  const { portrait } = site.identity;
  const { portraitHint, portraitLabel } = site.ui;
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const startSweepRef = useRef<() => void>(() => {});
  const revealedRef = useRef(false);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // Reveal sweep: progress 0 = ASCII, 1 = photo. Only ever runs forwards.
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
      progress = Math.min(1, progress + dt / SWEEP_MS);
      apply();
      raf = progress < 1 ? requestAnimationFrame(step) : 0;
    };

    startSweepRef.current = () => {
      if (reduced) {
        progress = 1;
        apply();
      } else if (!raf && progress < 1) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };
    if (revealedRef.current) startSweepRef.current();
    else apply();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      startSweepRef.current = () => {};
    };
  }, [reduced]);

  // Smiley rendering, idle shimmer and blinking.
  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!frame || !canvas || !ctx) return;

    let disposed = false;
    const cleanups: (() => void)[] = [];
    let family = "";
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let grids: ReturnType<typeof drawSmiley> | null = null;
    let cur: Cells = { chars: [], tone: new Uint8Array(0) };
    let flicker: number[] = [];
    let palette: string[] = [];
    let nextBlink = 0;
    let blinkEnd = 0;

    const drawCell = (i: number, ch: string) => {
      const c = i % cols;
      const r = (i / cols) | 0;
      ctx.fillStyle = palette[TONE.blank];
      ctx.fillRect(c * cellW, r * cellH, cellW + 0.5, cellH + 0.5);
      if (cur.tone[i] === TONE.blank) return;
      ctx.fillStyle = palette[cur.tone[i]];
      ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
    };

    const layout = () => {
      const w = frame.clientWidth;
      const h = frame.clientHeight;
      if (w === 0 || h === 0) return;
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
      grids = drawSmiley(cols, rows, cellW, cellH);
      cur = blinkEnd ? grids.closed : grids.open;
      flicker = [];

      ctx.font = `${fontPx}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = palette[TONE.blank];
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < cur.chars.length; i++) {
        if (cur.tone[i] === TONE.blank) continue;
        ctx.fillStyle = palette[cur.tone[i]];
        ctx.fillText(cur.chars[i], ((i % cols) + 0.5) * cellW, (((i / cols) | 0) + 0.5) * cellH);
      }
      setReady(true);
    };

    const scheduleBlink = (now: number) => {
      const [lo, hi] = BLINK_EVERY_MS;
      nextBlink = now + lo + Math.random() * (hi - lo);
    };

    const setEyes = (blinking: boolean) => {
      if (!grids) return;
      cur = blinking ? grids.closed : grids.open;
      for (const i of grids.eyeCells) drawCell(i, cur.chars[i]);
    };

    let stopLoop = () => {};
    const tick = (now: number) => {
      if (revealedRef.current) {
        stopLoop();
        return;
      }
      if (!cols || !grids) return;
      for (const i of flicker) drawCell(i, cur.chars[i]);
      flicker = [];

      if (blinkEnd && now >= blinkEnd) {
        blinkEnd = 0;
        setEyes(false);
        scheduleBlink(now);
      } else if (!blinkEnd) {
        if (!nextBlink) scheduleBlink(now);
        else if (now >= nextBlink) {
          blinkEnd = now + BLINK_MS;
          setEyes(true);
        }
      }

      const count = Math.round(cols * rows * SHIMMER_SHARE);
      for (let k = 0; k < count; k++) {
        const i = (Math.random() * cols * rows) | 0;
        // Only the face's strokes shimmer; the faint shading stays calm.
        if (cur.tone[i] < TONE.muted) continue;
        flicker.push(i);
        drawCell(i, RAMP[4 + ((Math.random() * (RAMP.length - 4)) | 0)]);
      }
    };

    const start = async () => {
      family = monoFamily();
      await monoReady(12);
      if (disposed) return;
      // Indexed by TONE.
      palette = ["--ink", "--ascii-dim", "--paper-2", "--paper", "--signal"].map(readToken);
      layout();
      cleanups.push(observeSize(frame, layout));
      if (!reduced && !revealedRef.current) {
        stopLoop = runVisibleLoop(canvas, SHIMMER_FPS, tick);
        cleanups.push(() => stopLoop());
      }
    };

    // Only start drawing once the frame is near the viewport (and actually displayed).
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

  const reveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    startSweepRef.current();
  };

  return (
    <>
      <div
        ref={frameRef}
        tabIndex={revealed ? -1 : 0}
        role="group"
        aria-label={revealed ? undefined : portraitLabel}
        className="relative overflow-hidden rounded-[8px] border border-line-2 bg-ink"
        onPointerEnter={(e) => e.pointerType !== "touch" && reveal()}
        // A tap ends in pointerup; a scroll starting on the frame ends in pointercancel instead.
        onPointerUp={(e) => e.pointerType === "touch" && reveal()}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && reveal()}
      >
        <Image
          src={portrait.src}
          width={portrait.width}
          height={portrait.height}
          alt={portrait.alt}
          sizes={sizes}
          placeholder={CLEAR_PLACEHOLDER}
          className={`h-auto w-full ${revealed ? "" : "opacity-0"}`}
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
      {/* Hint line: made invisible (not removed) after the reveal, so its line box stays and
          nothing shifts. The frame's aria-label already tells assistive tech what to do. */}
      <p aria-hidden className={`mt-3 font-mono text-[12px] text-mute ${revealed ? "invisible" : ""}`}>
        {/* Solid ink plate so the hero field never runs behind the hint; the negative
            margins cancel the padding, so the text stays exactly where it was. */}
        <span className="-mx-1.5 -my-0.5 inline-block bg-ink px-1.5 py-0.5">
          <span className="pointer-coarse:hidden">{portraitHint.fine}</span>
          <span className="hidden pointer-coarse:inline">{portraitHint.coarse}</span>
        </span>
      </p>
    </>
  );
}
