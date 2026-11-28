# File map

- `CLAUDE.md` — agent rules, commands
- `docs/SPEC.md` — design system, structure, definition of done
- `docs/CONTENT.md` — all facts/copy source
- `docs/PLAN.md` — tasks + status
- `package.json` / `package-lock.json` — npm deps (next/react/react-dom pinned exact) and scripts
- `next.config.ts` — Next.js config
- `tsconfig.json` — TypeScript (strict, `@/*` → `src/*`)
- `eslint.config.mjs` — ESLint flat config (next core-web-vitals + typescript)
- `postcss.config.mjs` — Tailwind v4 PostCSS plugin
- `next-env.d.ts` — Next.js types (generated, gitignored)
- `src/app/layout.tsx` — root layout: fonts (`--font-sans`, `--font-mono`), metadata
- `src/app/globals.css` — design tokens + Tailwind `@theme`, base styles
- `src/app/page.tsx` — single page with section anchors (top, work, projects, about, contact)
- `src/app/favicon.ico` — favicon (Next default)
- `src/content/site.ts` — typed site content, `isTodo` / `liveLinks` helpers
- `src/components/` — (task 2+) UI sections and ASCII components
- `public/` — static assets (resume.pdf, portrait)
- `public/images/portrait.jpg` — hero portrait
