# Portfolio — Spec

Personal portfolio for Ryan Moody, aimed at software-engineering hiring managers. Mostly professional, a little personal. One page, single scroll.

## Goals
- A reviewer gets name, role, best work, and a way to contact/download the resume **within 5 seconds, without scrolling**.
- Every claim links to something inspectable (live demo, repo, stats page).
- Distinct, commanding visual identity: dark, ASCII, motion — but motion never blocks reading.
- Fast and accessible: Lighthouse ≥ 95 on Performance, Accessibility, Best Practices, SEO (mobile). Works at 360px width.

## Non-goals
- No blog, CMS, i18n, analytics, contact form backend, or multi-page routing (beyond `/resume.pdf`).
- No 3D/WebGL. ASCII effects are `<canvas>` 2D or DOM text only.

## Research-backed rules (from hiring-manager guidance)
1. First pass is seconds long → hero states who/what/where + resume + contact immediately.
2. 3–5 strong projects beat many weak ones; each has problem → approach → result + stack + links.
3. Deployed demos matter; reviewers rarely run code. Prefer "Live" buttons, then "Code".
4. Quantify impact (users, visits, scale).
5. Mobile and speed matter; flashy animation must not cost clarity.
6. Contact reachable from anywhere (sticky nav + footer).

## Stack
- Next.js 15 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4.
- Fonts via `next/font/google`: **Space Grotesk** (400/500, display + body), **JetBrains Mono** (400/500, labels, ASCII, code).
- No other runtime dependencies unless a task brief allows it.
- Deploy target: Vercel (zero-config). Static rendering for everything.

## Design system
Tokens live in `src/app/globals.css` as CSS variables, exposed to Tailwind via `@theme`.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0B0B0C` | page background |
| `--ink-2` | `#121214` | card / preview backgrounds |
| `--line` | `#1E1E20` (section dividers), `--line-2` `#2A2A2C` (card borders) | hairlines |
| `--paper` | `#EDEBE4` | primary text |
| `--paper-2` | `#DAD7CF` | secondary body text (bullets, stories, org names) |
| `--mute` | `#A9A69E` | small metadata only (mono labels, captions) |
| `--ascii-dim` | `#2C2C2E` | background ASCII field |
| `--signal` | `#FF3B1F` | single accent: CTAs, dates of current roles, cursor, the period after headings |

- Dark only (it is the identity). Contrast: all text ≥ 4.5:1 on `--ink` (`--mute` ≈ 8:1, `--paper-2` ≈ 13:1).
- Type scale: hero name `clamp(48px, 9vw, 120px)` / 500 / tracking -0.03em; section titles 40–56px; body 16–18px / 1.6; labels mono 12px (12px is the minimum anywhere).
- Section headers are just the title (no command labels): `Experience.`, `Projects.`, `About me.`, footer `Let's build something.`
- Headings end with a `--signal` period: `Ryan Moody.`
- Radius 4px for chips, 6px for buttons, 8px for cards and logo tiles. Borders 1px. No shadows, no gradients except the ASCII field and the project-card hover beam.
- Buttons: primary = `--signal` fill, `--ink` mono 14px/500 text (5.5:1); secondary = 40px outline (`--paper` at 40%, hover full `--paper` + signal icon). Brand icons (GitHub, LinkedIn, Discord, YouTube) are inline SVGs in `src/components/icons.tsx`; icon-only links carry an `aria-label`.
- List markers: 6px solid `--signal` squares (hero line, experience bullets).
- Max content width 1120px, side gutter 16px mobile / 24px desktop.
- Motion: respects `prefers-reduced-motion` everywhere (static frame, no loops). Section entrance = text "decode" (random glyphs settle into real text, ≤ 600 ms) triggered once by IntersectionObserver.

## Page structure (single page, `src/app/page.tsx`)
1. **Sticky nav** — left `ryan.moody_` (blinking signal cursor). Right: anchor links (work, projects, about) + `resume ↓` (when present), LinkedIn + GitHub icons. Collapses to the two icons on mobile. Email lives in the footer only.
2. **Hero (`#top`, full viewport, centered)** — background: animated ASCII field on canvas, brightening around the pointer, dimmed in a soft center ellipse behind the text. Centered block (max 900px): status pill (`Looking for work`, pulsing signal dot) + location chip with pin icon; `DecodeText` name; role; highlights row (signal-square separators); actions: `Projects` (primary) · `Experience` (outline) · LinkedIn / GitHub / Instagram icon buttons. Out-of-flow `scroll` cue with a bobbing chevron at the bottom (static under reduced motion).
3. **Experience (`#work`)** — vertical timeline of the three roles: dates | rail | content on md+ (rail on the left, dates above each role on mobile). The rail's signal fill is scroll-linked; nodes turn signal as the fill passes; the current role's node pulses. Each role shows its company logo as a 44px tile left of the title + org.
4. **Projects (`#projects`)** — three full-width cards: media left (screenshot, or the Roblox icon collage), text right (timeframe, title, stats, story, stack chips, `Visit ↗` + optional secondary: Roblox's YouTube icon button, or a `Watch demo` outline button). Stacked below 1024px. On hover / focus-within a signal beam chases around the card border (`.beam-card`, CSS only; static 1px signal border under reduced motion).
5. **About me (`#about`)** — `3fr / 2fr`: left, one paragraph + four facts (2×2 on md+, border-top cells); right, the **AsciiPortrait** (lazy): an ASCII smiley on canvas (shimmer, blinks every 4–6 s) that reveals the real photo with a top→bottom scan line on hover / focus / tap — one-way, it stays revealed — with a `hover to say hi` / `tap to say hi` hint that turns invisible after the reveal (no shift). Below the facts on mobile (max 420px).
6. **Contact footer (`#contact`)** — compact: `Let's build something.` (`clamp(32px, 5vw, 64px)`), one row of actions (`email` copy-to-clipboard outline button with mail icon, LinkedIn / GitHub / Discord icon buttons, resume when present), `© 2026 Ryan Moody`.

## Content
All copy and links live in **one typed file**, `src/content/site.ts`; components never hardcode copy. Facts come only from `docs/CONTENT.md`; unknown values are `TODO_*` strings, and any link whose value is a TODO is not rendered.

## Accessibility
- Decorative ASCII canvases/pre blocks are `aria-hidden`; real text exists in DOM for every animated text.
- Keyboard: visible focus ring (2px `--signal` outline, 2px offset); skip link to `#work`.
- Semantic landmarks: `header`, `main`, `section[aria-labelledby]`, `footer`.

## Definition of done (MVP)
- `npm run build` and `npm run lint` pass with zero errors.
- All sections render with real content from `site.ts`; all links valid (TODOs listed).
- Animations pause when off-screen and are static under reduced motion; no layout shift from fonts/canvas.
- Lighthouse mobile ≥ 95 in all four categories; no horizontal scroll at 360px.
- Metadata: title, description, Open Graph image (static, ASCII-styled), favicon.
