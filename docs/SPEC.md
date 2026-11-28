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
| `--paper-2` | `#BDBAB2` | secondary text |
| `--mute` | `#8A877F` | labels, metadata |
| `--ascii-dim` | `#2C2C2E` | background ASCII field |
| `--signal` | `#FF3B1F` | single accent: CTAs, dates of current roles, cursor, the period after headings |

- Dark only (it is the identity). Contrast: all text ≥ 4.5:1 on `--ink` (`--mute` passes at 5.6:1; verify).
- Type scale: hero name `clamp(48px, 9vw, 120px)` / 500 / tracking -0.03em; section titles 40–56px; body 16–18px / 1.6; labels mono 12px uppercase-free, letter-spacing 0.08em.
- Section labels are terminal commands: `01 / whoami`, `02 / git log --experience`, `03 / ls ./projects`, `04 / off-the-keyboard`, `05 / contact`.
- Headings end with a `--signal` period: `Ryan Moody.`
- Radius 4px for buttons/chips, 8px for cards. Borders 1px. No shadows, no gradients except the ASCII field itself.
- Max content width 1120px, side gutter 16px mobile / 24px desktop.
- Motion: respects `prefers-reduced-motion` everywhere (static frame, no loops). Section entrance = text "decode" (random glyphs settle into real text, ≤ 600 ms) triggered once by IntersectionObserver.

## Page structure (single page, `src/app/page.tsx`)
1. **Sticky nav** — left `ryan.moody_` (blinking signal cursor). Right: anchor links (work, projects, about) + `resume ↓`, `github`, `email` (email in signal). Collapses to the three action links on mobile.
2. **Hero (`#top`, full viewport)** — background: animated ASCII field on canvas (layered sine/noise mapped to ` .:-=+*#%@`, dim color), brightening in a radius around the pointer. Foreground: `> whoami` label, name, one-line pitch, meta line, two CTAs (`view projects` signal-filled, `download resume` outline). Right side on ≥1024px: **AsciiPortrait** (photo rendered as ASCII, resolves to the real photo on hover/tap; placeholder until photo supplied).
3. **Experience (`#work`)** — git-log style timeline: date column (mono, signal for current) + role, org, 1–2 bullet outcomes, stack chips. Includes education line at the end.
4. **Projects (`#projects`)** — featured cards (2-up desktop, 1-up mobile), each with an ASCII preview panel (hand-authored art per project, subtle animation), title, one-sentence pitch, problem/approach/result (3 short lines), stack chips, metric badge, Live / Code buttons. Then a compact "also" row.
5. **About (`#about`)** — short personal paragraph + D1 soccer captain strip with an animated ASCII ball.
6. **Contact footer (`#contact`)** — huge `Let's build something.`, links (email, LinkedIn, GitHub, resume, YouTube), copyright line.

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
