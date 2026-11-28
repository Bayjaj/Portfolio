# Plan

Status legend: [ ] pending · [x] accepted

## 1. Scaffold — Light · deps: none · [x]
Create the Next.js 15 App Router app in the repo root (TypeScript strict, Tailwind v4, ESLint, `src/` dir, `@/*` alias, npm). Remove boilerplate pages/assets. Add `next/font` Space Grotesk + JetBrains Mono in `src/app/layout.tsx`, design tokens from SPEC "Design system" in `src/app/globals.css` (`@theme`), body = ink bg / paper text. Create `src/content/site.ts` with typed data for every fact in `docs/CONTENT.md` (types: `Experience`, `Project`, `Link`, etc.; TODO values kept as `TODO_*` strings plus an `isTodo()` helper). `page.tsx` renders a plain placeholder listing section ids. Verify: `npm run build` + `npm run lint` clean.

## 2. Shell + static sections — Medium · deps: 1 · [x]
Build `Nav` (sticky), `SectionHeader` (mono command label + heading with signal period), `Experience`, `Projects` (cards with ASCII preview slot that takes a static `<pre>` string for now), `About` (soccer strip), `Footer` (contact) per SPEC "Page structure", all reading from `site.ts`. Responsive to 360px. Skip link, focus styles, landmarks. Hero gets a static placeholder layout (text + CTAs) with an empty slot for the canvas and portrait. Verify: build/lint; screenshot at 1440 and 375 widths.

## 3. Motion + ASCII engine — Careful · deps: 2 · [x]
`AsciiField` (hero canvas, pointer-reactive, DPR-aware, pauses off-screen and on hidden tab, static frame under reduced motion, no layout shift), `AsciiPortrait` (image → ASCII via offscreen canvas sampling, cross-fades to the real image on hover/focus/tap; works with a placeholder image until the real photo exists), `DecodeText` (glyph-settle entrance, once, real text always in DOM for a11y), animated ASCII previews for project cards and the soccer ball. Verify: build/lint; 60fps-ish on desktop (no long tasks > 50 ms in Performance trace), reduced-motion static.

## 4. Polish + ship checks — Medium · deps: 3 · [x]
Metadata (title, description, OG image via `opengraph-image.tsx` in the ASCII style, favicon), `public/resume.pdf` slot, Lighthouse mobile ≥ 95 all categories, fix any a11y/contrast findings, no horizontal scroll at 360px, README with run/deploy instructions. Verify: Lighthouse report numbers in the handback.
Result (local `next build` + `next start`, Lighthouse 12.8.2): mobile 98 / 96 / 96 / 100, desktop 100 / 96 / 100 / 100 (Perf / A11y / BP / SEO). Remaining Lighthouse flags are deliberate: contrast on the decorative `aria-hidden` ASCII previews (`text-signal/80`), 11px mono labels (font-size, BP), desktop `lcp-lazy-loaded` (hero portrait stays lazy so phones never fetch it). CLS 0 with font preloads; on Windows builds Next 15.5 omits the `next/font` preload tags, leaving ~0.001 from the Space Grotesk swap (see README).

## 5. Revision round 1 — Careful · deps: 4 · [x]
Owner revisions: brighter `--paper-2` / `--mute`, 12px minimum text; section headers without command labels ("Experience", "Projects", "About me"); hero = name + three-part hero line + one CTA, portrait on all sizes; AsciiPortrait becomes a procedural ASCII smiley (shimmer, blink) with a one-way scan-line photo reveal; Experience becomes a vertical timeline with a scroll-linked rail (3 roles); Projects become full-width photo cards (screenshots, Roblox icon collage); "About me" replaces "Off the keyboard"; every email action is a copy-to-clipboard button; footer trimmed; removed AsciiBall, AsciiAnimation, preview art, skills/education/leadership/also data. Verify: build + lint, screenshots 1440/375, CLS, long tasks, reduced motion, 360px overflow.
