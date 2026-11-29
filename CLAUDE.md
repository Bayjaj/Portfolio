# Portfolio

Next.js 15 App Router · React 19 · TypeScript strict · Tailwind v4 · npm. Single-page site deployed to Vercel.

## Commands
- `npm run dev` — local dev at http://localhost:3000
- `npm run build` — production build (must pass)
- `npm run lint` — ESLint (must pass)
- Verification builds while a dev server may be running: `NEXT_DIST_DIR=.next-check npm run build` then `NEXT_DIST_DIR=.next-check npx next start -p 3124` — never build into `.next` (it breaks the running dev server).

## Conventions
- All copy, links and facts live in `src/content/site.ts`; components never hardcode copy. Facts come only from `docs/CONTENT.md` — never invent stats, dates or links.
- `TODO_*` values: render nothing for that link/field rather than a broken link.
- Colors only via the tokens in `src/app/globals.css` (`--ink`, `--paper`, `--signal`, …). `--signal` is the only accent.
- Every animation must respect `prefers-reduced-motion`, pause off-screen, and keep real text in the DOM (decorative ASCII is `aria-hidden`).
- No new runtime dependencies without a brief that allows it.
- Only show projects listed in `docs/CONTENT.md`; never add others.

## Docs
- `docs/SPEC.md` — design system, page structure, definition of done
- `docs/CONTENT.md` — source of truth for all facts
- `docs/PLAN.md` — task list and status
- `filemap.md` — where things live (update when adding/moving files)
