import type { ReactNode } from "react";

/** Outline button look shared by icon links, the footer email button and text secondaries. */
export const outlineButton =
  "inline-flex h-10 items-center justify-center rounded-[6px] border border-paper/40 text-paper transition-colors hover:border-paper hover:text-signal";

/** 40×40 outline icon link to an external page; `label` is its accessible name. */
export function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`${outlineButton} w-10`}
    >
      {children}
    </a>
  );
}
