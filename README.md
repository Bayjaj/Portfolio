# Ryan Moody — portfolio

Single-page portfolio for Ryan Moody, software engineer: experience, selected projects and contact, styled as a dark terminal page with hand-built ASCII motion (a pointer-reactive hero field, an ASCII portrait that decodes into the photo, animated project previews). All animation respects `prefers-reduced-motion` and pauses off-screen.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · `next/font` (Space Grotesk, JetBrains Mono) · `next/og` for the share image and icons. No other runtime dependencies.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
npm run lint
```

## Edit content

- All copy, links and facts live in `src/content/site.ts`. Components never hardcode copy.
- `docs/CONTENT.md` is the source of truth for facts — change it first, then mirror the change in `site.ts`.
- Any value starting with `TODO_` renders nothing (the link or button is hidden) until it is replaced with a real value.

### Add the resume

1. Drop the PDF at `public/resume.pdf`.
2. In `src/content/site.ts`, set `identity.resume` to `"/resume.pdf"` (replacing `TODO_RESUME`).

That is all: the nav "resume ↓" link, the hero button (which switches from "email me" to "download resume") and the footer "resume ↓" link all appear automatically once the value is no longer a `TODO_`.

### Add the AI Advisor demo video

In `src/content/site.ts`, find the "AI Academic Advisor" project and replace the `TODO_ADVISOR_VIDEO` href of the "Watch demo" link with the video URL — either an unlisted YouTube link (`https://youtu.be/...`) or a file you put in `public/` (e.g. `public/advisor-demo.mp4` → `"/advisor-demo.mp4"`). The button appears on the card once it is set.

## Deploy (Vercel)

1. Push the repo to GitHub and import it at vercel.com → **Add New… → Project**. The Next.js framework preset is detected automatically; no build settings need changing.
2. In the project's **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to the final domain (e.g. `https://ryanmoody.dev`), then redeploy.

`NEXT_PUBLIC_SITE_URL` is used as `metadataBase`, so Open Graph / Twitter image URLs are absolute. If it is unset, the site falls back to `https://ryan-moody.vercel.app`, which is a **placeholder** domain — set the variable before sharing links.

## Notes

- The share image (`src/app/opengraph-image.tsx`, reused by `twitter-image.tsx`) and the icons (`icon.tsx`, `apple-icon.tsx`) are generated at build time with `next/og` and its bundled default font, so the build never fetches a font for them.
- Building on Windows, Next.js 15.5 does not emit the `<link rel="preload">` tags for `next/font` files (its font-manifest plugin only matches `/` paths). Builds on Linux, including Vercel, preload the fonts normally.
