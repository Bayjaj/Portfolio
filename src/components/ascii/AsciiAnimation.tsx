"use client";

import { useEffect, useRef, useState } from "react";
import { runVisibleLoop, useReducedMotion } from "./motion";

/**
 * A `<pre>` that cycles through pre-authored frames while on screen. Frame 0 is the
 * SSR/static frame (shown under reduced motion). Frames must share line count/widths.
 */
export function AsciiAnimation({
  frames,
  fps,
  className,
}: {
  frames: string[];
  fps: number;
  className?: string;
}) {
  const ref = useRef<HTMLPreElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || frames.length < 2) {
      setIndex(0);
      return;
    }
    return runVisibleLoop(el, fps, () => setIndex((i) => (i + 1) % frames.length));
  }, [frames.length, fps, reduced]);

  return (
    <pre ref={ref} className={className}>
      {frames[index] ?? frames[0]}
    </pre>
  );
}
