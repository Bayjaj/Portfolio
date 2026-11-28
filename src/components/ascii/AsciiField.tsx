"use client";

import { useEffect, useRef } from "react";
import {
  capDpr,
  monoFamily,
  monoReady,
  observeSize,
  parseColor,
  readToken,
  runVisibleLoop,
  useReducedMotion,
} from "./motion";

const RAMP = " .,:-=+*#%@";
const FONT_PX = 13;
const CELL_H = 16;
const FPS = 30;
const BOOT_MS = 900;
const GAMMA = 3.2; // ~63% of cells land on space/dot (measured offline) so the field stays sparse
const RADIUS = 180;
const CORE = 40;
const EASE = 0.12;
const BOOST = 0.55;
const LEVELS = 8; // color steps from --ascii-dim to --paper-2; row LEVELS = --signal
const SIGNAL_CHANCE = 0.06;
const STATIC_T = 12; // field time used for the reduced-motion still

type Rgb = [number, number, number];

function mix(a: Rgb, b: Rgb, t: number): string {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/**
 * Hero background: a flowing ASCII field on canvas that brightens around the pointer.
 * Decorative (aria-hidden); positioned absolutely so it never affects layout.
 */
export function AsciiField() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;
    const section = wrap.closest("section") ?? wrap.parentElement ?? wrap;

    let disposed = false;
    const cleanups: (() => void)[] = [];

    // Grid + atlas state.
    let cellW = 9;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let spriteW = 0;
    let spriteH = 0;
    let atlasDpr = 0;
    let jitter = new Float32Array(0);
    const atlas = document.createElement("canvas");
    const atlasCtx = atlas.getContext("2d");

    // Pointer state (client coords; eased position in canvas CSS px).
    let clientX = 0;
    let clientY = 0;
    let active = false;
    let touchDown = false;
    let px = 0;
    let py = 0;
    let hl = 0;

    // Time state.
    let t = 0;
    let bootMs = 0;
    let lastNow = 0;

    const buildAtlas = () => {
      if (!atlasCtx) return;
      spriteW = Math.ceil(cellW * dpr);
      spriteH = Math.ceil(CELL_H * dpr);
      atlas.width = spriteW * RAMP.length;
      atlas.height = spriteH * (LEVELS + 1);
      const dim = parseColor(readToken("--ascii-dim"));
      const bright = parseColor(readToken("--paper-2"));
      const signal = readToken("--signal");
      atlasCtx.clearRect(0, 0, atlas.width, atlas.height);
      atlasCtx.font = `${FONT_PX * dpr}px ${monoFamily()}`;
      atlasCtx.textAlign = "center";
      atlasCtx.textBaseline = "middle";
      for (let l = 0; l <= LEVELS; l++) {
        atlasCtx.fillStyle = l === LEVELS ? signal : mix(dim, bright, l / (LEVELS - 1));
        for (let k = 1; k < RAMP.length; k++) {
          atlasCtx.fillText(RAMP[k], k * spriteW + spriteW / 2, l * spriteH + spriteH / 2);
        }
      }
      atlasDpr = dpr;
    };

    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      dpr = capDpr();
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const nextCols = Math.ceil(w / cellW);
      const nextRows = Math.ceil(h / CELL_H);
      if (nextCols * nextRows !== jitter.length) {
        jitter = new Float32Array(nextCols * nextRows);
        for (let i = 0; i < jitter.length; i++) jitter[i] = Math.random();
      }
      cols = nextCols;
      rows = nextRows;
      if (atlasDpr !== dpr) buildAtlas();
    };

    const draw = (bootP: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const hasPointer = hl > 0.01;
      const r2 = RADIUS * RADIUS;
      const core2 = CORE * CORE;
      const drift = t * 0.35;
      const sweep = bootP * 1.25;
      for (let r = 0; r < rows; r++) {
        const cy = (r + 0.5) * CELL_H;
        const dy = cy - py;
        const ty = r * dpr * CELL_H;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (bootP < 1 && c / cols > sweep - jitter[i] * 0.25) continue;
          const x = c + drift;
          // Three sines in different directions/speeds, each warping the next.
          const a = Math.sin(x * 0.055 + r * 0.02 + t * 0.5);
          const b = Math.sin(r * 0.12 - x * 0.015 - t * 0.35 + a * 1.4);
          const s = a + b + Math.sin(x * 0.035 + r * 0.08 + t * 0.25 + b * 1.1);
          let v = Math.pow((s + 3) / 6, GAMMA);
          let level = 0;
          if (hasPointer) {
            const dx = (c + 0.5) * cellW - px;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2) {
              let f = 1 - Math.sqrt(d2) / RADIUS;
              f = f * f * (3 - 2 * f) * hl;
              v = Math.min(1, v + f * BOOST);
              level = Math.round(f * (LEVELS - 1));
              if (d2 < core2 && Math.random() < SIGNAL_CHANCE * hl) level = LEVELS;
            }
          }
          const k = Math.min(RAMP.length - 1, (v * RAMP.length) | 0);
          if (k === 0) continue;
          ctx.drawImage(
            atlas,
            k * spriteW,
            level * spriteH,
            spriteW,
            spriteH,
            Math.round(c * cellW * dpr),
            ty,
            spriteW,
            spriteH,
          );
        }
      }
    };

    const frame = (now: number) => {
      const dt = lastNow ? Math.min(now - lastNow, 100) : 0;
      lastNow = now;
      t += dt / 1000;
      bootMs += dt;
      const rect = canvas.getBoundingClientRect();
      const tx = clientX - rect.left;
      const ty = clientY - rect.top;
      if (hl < 0.01) {
        px = tx;
        py = ty;
      } else {
        px += (tx - px) * EASE;
        py += (ty - py) * EASE;
      }
      hl += ((active ? 1 : 0) - hl) * 0.15;
      draw(Math.min(1, bootMs / BOOT_MS));
    };

    const drawStatic = () => {
      t = STATIC_T;
      hl = 0;
      draw(1);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !touchDown) return;
      clientX = e.clientX;
      clientY = e.clientY;
      active = true;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touchDown = true;
      clientX = e.clientX;
      clientY = e.clientY;
      active = true;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touchDown = false;
      active = false;
    };
    const onLeave = () => {
      touchDown = false;
      active = false;
    };

    const start = async () => {
      const font = await monoReady(FONT_PX);
      if (disposed) return;
      ctx.font = font;
      cellW = Math.round(ctx.measureText("M").width + 1);
      resize();
      if (reduced) {
        drawStatic();
        cleanups.push(
          observeSize(wrap, () => {
            resize();
            drawStatic();
          }),
        );
        return;
      }
      cleanups.push(observeSize(wrap, resize));
      cleanups.push(runVisibleLoop(canvas, FPS, frame));
      const opts = { passive: true };
      section.addEventListener("pointermove", onMove, opts);
      section.addEventListener("pointerdown", onDown, opts);
      section.addEventListener("pointerup", onUp, opts);
      section.addEventListener("pointercancel", onUp, opts);
      section.addEventListener("pointerleave", onLeave, opts);
      cleanups.push(() => {
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerdown", onDown);
        section.removeEventListener("pointerup", onUp);
        section.removeEventListener("pointercancel", onUp);
        section.removeEventListener("pointerleave", onLeave);
      });
    };
    void start();

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, [reduced]);

  return (
    <div ref={wrapRef} data-slot="ascii-field" aria-hidden className="absolute inset-0">
      <canvas ref={canvasRef} className="ascii-field-mask absolute inset-0 h-full w-full" />
    </div>
  );
}
