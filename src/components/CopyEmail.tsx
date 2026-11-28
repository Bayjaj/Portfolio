"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

const { email } = site.identity;
const { copyEmail, links } = site.ui;
const COPIED_MS = 2000;

/** Copies via a temporary off-screen input, for browsers without the async clipboard API. */
function legacyCopy(text: string): boolean {
  const input = document.createElement("input");
  input.value = text;
  input.readOnly = true;
  input.tabIndex = -1;
  input.setAttribute("aria-hidden", "true");
  input.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  document.body.appendChild(input);
  input.focus();
  input.select();
  input.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  input.remove();
  return ok;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
}

/**
 * The email action: a real <button> that copies the address to the clipboard, swaps its
 * label to "copied ✓" for 2 s and announces the copy politely. Both labels share one grid
 * cell, so the button keeps the width of the longer one and never reflows its neighbours.
 */
export function CopyEmail({ variant }: { variant: "nav" | "footer" }) {
  const [copied, setCopied] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const onClick = async () => {
    const ok = await copyText(email);
    buttonRef.current?.focus({ preventScroll: true });
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  const idle = variant === "nav" ? links.email : email;
  const footer = variant === "footer";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        className={
          footer
            ? "group cursor-pointer text-left font-mono"
            : "cursor-pointer font-mono text-signal hover:brightness-110"
        }
      >
        <span
          className={`grid ${
            footer
              ? "justify-items-start text-xl text-paper transition-colors group-hover:text-signal md:text-3xl"
              : "justify-items-end"
          }`}
        >
          <span className={`[grid-area:1/1] ${copied ? "invisible" : ""}`}>{idle}</span>
          <span className={`[grid-area:1/1] ${copied ? "text-signal" : "invisible"}`}>
            {copyEmail.copied}
          </span>
        </span>
        {footer && (
          <span className={`mt-2 block text-[12px] text-mute ${copied ? "invisible" : ""}`}>
            {copyEmail.hint}
          </span>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? copyEmail.announce : ""}
      </span>
    </>
  );
}
