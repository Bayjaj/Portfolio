import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// Static share card, rendered once at build. Uses next/og's bundled default font, so the
// build never depends on fetching a web font.

export const alt = `${site.identity.name} — Software Engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0B0B0C";
const PAPER = "#EDEBE4";
const MUTE = "#8A877F";
const DIM = "#2C2C2E";
const SIGNAL = "#FF3B1F";
const RAMP = " .:-=+*#%@";

const CELL_W = 14;
const CELL_H = 18;
const COLS = Math.ceil(size.width / CELL_W);
const ROWS = 12;

/** Decorative ASCII texture: two crossing sine waves mapped onto the ramp. */
function textureRows(): string[] {
  return Array.from({ length: ROWS }, (_, r) => {
    let row = "";
    for (let c = 0; c < COLS; c++) {
      const s = Math.sin(c * 0.11 + r * 0.35) + Math.sin(c * 0.045 - r * 0.6 + 1.3);
      const v = Math.pow((s + 2) / 4, 1.6);
      row += RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
    }
    return row;
  });
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: INK,
          color: PAPER,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            display: "flex",
            flexDirection: "column",
            color: DIM,
            fontSize: 16,
          }}
        >
          {textureRows().map((row, r) => (
            <div key={r} style={{ display: "flex", height: CELL_H }}>
              {row.split("").map((ch, c) => (
                <div
                  key={c}
                  style={{ display: "flex", width: CELL_W, justifyContent: "center" }}
                >
                  {ch === " " ? "" : ch}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", position: "absolute", top: 48, left: 64, fontSize: 28 }}>
          {site.ui.brand}
          <span style={{ color: SIGNAL }}>_</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            left: 64,
            bottom: 72,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 136,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            {site.identity.name}
            <span style={{ color: SIGNAL }}>.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: MUTE }}>{site.ui.ogTagline}</div>
        </div>
      </div>
    ),
    size,
  );
}
