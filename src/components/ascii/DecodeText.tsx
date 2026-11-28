"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#";
const TOTAL_MS = 600;
const FIRST_SETTLE_MS = 140;
const GLYPH_STEP_MS = 33;

function randomGlyph(): string {
  return GLYPHS[(Math.random() * GLYPHS.length) | 0];
}

/** Per-character state: `null` = settled (real char visible), string = scramble glyph shown. */
type Glyphs = (string | null)[] | null;

/**
 * Heading text that "decodes" once when it first scrolls into view. The real characters
 * always occupy the layout (only their color flips), so size and wrapping never change;
 * the scramble glyphs are aria-hidden overlays clipped to each character's box.
 * Renders `text` followed by the signal period.
 */
export function DecodeText({ text }: { text: string }) {
  const chars = Array.from(text.trim());
  const count = chars.length;
  // Words (runs of non-space chars, by index into `chars`) and the spaces between them.
  const words: ({ space: true; text: string } | { space: false; indices: number[] })[] = [];
  chars.forEach((c, i) => {
    const last = words[words.length - 1];
    if (/\s/.test(c)) {
      if (last?.space) last.text += c;
      else words.push({ space: true, text: c });
    } else if (last && !last.space) {
      last.indices.push(i);
    } else {
      words.push({ space: false, indices: [i] });
    }
  });
  const rootRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  // `periodHidden` is separate so the period can appear only at the very end.
  const [glyphs, setGlyphs] = useState<Glyphs>(null);
  const [periodHidden, setPeriodHidden] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced || doneRef.current) {
      setGlyphs(null);
      setPeriodHidden(false);
      return;
    }
    const isSpace = chars.map((c) => /\s/.test(c));
    const scrambled = () => chars.map((_, i) => (isSpace[i] ? null : randomGlyph()));
    setGlyphs(scrambled());
    setPeriodHidden(true);

    let raf = 0;
    let start = 0;
    let lastGlyph = -Infinity;
    const settleAt = chars.map(
      (_, i) => FIRST_SETTLE_MS + ((TOTAL_MS - FIRST_SETTLE_MS - 40) * i) / Math.max(1, count - 1),
    );

    const tick = (now: number) => {
      if (!start) start = now;
      const t = now - start;
      if (t >= TOTAL_MS) {
        doneRef.current = true;
        setGlyphs(null);
        setPeriodHidden(false);
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
      if (now - lastGlyph < GLYPH_STEP_MS) return;
      lastGlyph = now;
      setGlyphs(chars.map((_, i) => (isSpace[i] || t >= settleAt[i] ? null : randomGlyph())));
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
    // `text` fully determines `chars`/`count`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduced]);

  return (
    <span ref={rootRef}>
      {words.map((word, w) => {
        if (word.space) return word.text;
        // nowrap per word: the absolutely positioned glyphs must not add break
        // opportunities inside a word (Chrome treats out-of-flow boxes as breakable).
        return (
          <span key={w} className="whitespace-nowrap">
            {word.indices.map((i) => {
              const g = glyphs?.[i];
              if (g == null) {
                return (
                  <span key={i} className="relative">
                    {chars[i]}
                  </span>
                );
              }
              return (
                <span key={i} className="relative">
                  <span className="text-transparent">{chars[i]}</span>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 flex select-none justify-center overflow-hidden"
                    style={{ lineHeight: "normal" }}
                  >
                    {g}
                  </span>
                </span>
              );
            })}
            {w === words.length - 1 && (
              <span className={periodHidden ? "text-transparent" : "text-signal"}>.</span>
            )}
          </span>
        );
      })}
    </span>
  );
}
