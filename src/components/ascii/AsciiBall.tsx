"use client";

import { useEffect, useRef, useState } from "react";
import { RAMP, runVisibleLoop, useReducedMotion } from "./motion";

const COLS = 28;
const ROWS = 14;
const FPS = 20;
const SPIN = 0.6; // rad/s
const PATCH_COS = Math.cos(0.36); // patch if angular distance to a vertex < 0.36 rad
const PATCH_CORE_COS = Math.cos(0.36 * 0.62); // inner part of a patch (drawn blank)
const START_ANGLE = 0.35; // a static pose where several patches face the viewer
const AMBIENT = 0.35; // light floor so the whole disc is always filled

function normalize(v: [number, number, number]): [number, number, number] {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

// 12 icosahedron vertices (0, ±1, ±φ) and cyclic permutations — the pentagon centres.
const PHI = (1 + Math.sqrt(5)) / 2;
const VERTS: number[] = [];
for (const a of [-1, 1]) {
  for (const b of [-PHI, PHI]) {
    for (const v of [
      [0, a, b],
      [a, b, 0],
      [b, 0, a],
    ] as [number, number, number][]) {
      VERTS.push(...normalize(v));
    }
  }
}

const AXIS = normalize([0.28, 1, 0.18]); // slightly tilted spin axis (y is up)
const LIGHT = normalize([-0.55, 0.6, 0.6]); // upper-left, toward the viewer

// Precomputed per-cell surface normal (view space) and Lambert shade; -1 = off the ball.
const NX = new Float32Array(COLS * ROWS);
const NY = new Float32Array(COLS * ROWS);
const NZ = new Float32Array(COLS * ROWS);
const SHADE = new Int8Array(COLS * ROWS);
const RIM = new Uint8Array(COLS * ROWS); // outermost ring: never blank, keeps the outline round
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c;
    // Chars are ~2:1 tall, so COLS = 2 × ROWS gives a round ball.
    const x = (c + 0.5 - COLS / 2) / (COLS / 2);
    const y = -(r + 0.5 - ROWS / 2) / (ROWS / 2);
    const d2 = x * x + y * y;
    if (d2 > 1) {
      SHADE[i] = -1;
      continue;
    }
    const z = Math.sqrt(1 - d2);
    NX[i] = x;
    NY[i] = y;
    NZ[i] = z;
    const lambert = Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
    const light = AMBIENT + (1 - AMBIENT) * lambert;
    // White panels: "=" in shadow up to "@" in full light.
    SHADE[i] = Math.round(2 + light * (RAMP.length - 3));
    RIM[i] = d2 > 0.78 ? 1 : 0;
  }
}

const out = new Array<string>(ROWS);
const line = new Array<string>(COLS);

/** Renders the ball rotated by `angle` (radians) about AXIS. */
function renderBall(angle: number): string {
  // Rotate view-space points by -angle (Rodrigues) to get ball-space positions.
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const [kx, ky, kz] = AXIS;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const shade = SHADE[i];
      if (shade < 0) {
        line[c] = " ";
        continue;
      }
      const x = NX[i];
      const y = NY[i];
      const z = NZ[i];
      const kdot = kx * x + ky * y + kz * z;
      const cx = ky * z - kz * y;
      const cy = kz * x - kx * z;
      const cz = kx * y - ky * x;
      const bx = x * cos + cx * sin + kx * kdot * (1 - cos);
      const by = y * cos + cy * sin + ky * kdot * (1 - cos);
      const bz = z * cos + cz * sin + kz * kdot * (1 - cos);
      let best = -1;
      for (let v = 0; v < VERTS.length; v += 3) {
        const d = bx * VERTS[v] + by * VERTS[v + 1] + bz * VERTS[v + 2];
        if (d > best) best = d;
      }
      // Black patches: blank core ringed by "." / ":", so pentagons read against the
      // lit panels; on the rim the core is ":" so the outline stays a clean circle.
      if (best > PATCH_CORE_COS) line[c] = RIM[i] ? ":" : " ";
      else if (best > PATCH_COS) line[c] = shade >= 6 ? ":" : ".";
      else line[c] = RAMP[shade];
    }
    out[r] = line.join("");
  }
  return out.join("\n");
}

const STATIC_FRAME = renderBall(START_ANGLE);

/** Procedural rotating ASCII soccer ball (decorative; caller wraps it aria-hidden). */
export function AsciiBall({ className }: { className?: string }) {
  const ref = useRef<HTMLPreElement>(null);
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState(STATIC_FRAME);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) {
      setFrame(STATIC_FRAME);
      return;
    }
    let angle = START_ANGLE;
    let last = 0;
    return runVisibleLoop(el, FPS, (now) => {
      // Cap the step so the spin resumes where it paused instead of jumping.
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      angle += (dt / 1000) * SPIN;
      setFrame(renderBall(angle));
    });
  }, [reduced]);

  return (
    <pre
      ref={ref}
      className={className}
      style={{ fontVariantLigatures: "none" }}
      suppressHydrationWarning
    >
      {frame}
    </pre>
  );
}
