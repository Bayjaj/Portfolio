# Ryan Moody: Personal Portfolio

Source for my personal portfolio site. I'm a software engineer finishing a B.S. in Computer Science (2027) and an M.S. in Software Engineering (2028) at the University of Detroit Mercy, where I also captain the NCAA Division I men's soccer team.

**Live site:** [moody-ryan-portfolio.vercel.app](https://moody-ryan-portfolio.vercel.app)

## What's on the site

- **Experience:** undergraduate research on Clevr AI, a web engineering internship at TiriVelo, and an IT internship at 3-Dimensional Services Group
- **Projects:**
  - [Clevr AI](https://educational-games-portfolio.vercel.app/): teaches programming fundamentals through puzzle games themed by AI around each student's interests, in the browser or in VR
  - [AI Academic Advisor](https://www.udmadvisor.com/): answers students' degree-planning questions from university course data that is refreshed daily
  - [Roblox games](https://yanns-studios.vercel.app/): six multiplayer games with over 5 million combined visits ([source](https://github.com/Bayjaj/Yanns-Studios))
- **About and contact:** a short bio plus links to LinkedIn and GitHub

## How it's built

A single page designed as a dark terminal, with motion drawn by hand in ASCII:

- a hero background that reacts to the pointer
- an ASCII smiley that reveals the portrait photo
- an experience timeline that follows the scroll

All animation respects `prefers-reduced-motion` and pauses when off-screen. The text stays real text, so the page works with screen readers.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · `next/font` · `next/og` for the share image and icons. There are no other runtime dependencies.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

All copy, links and facts live in `src/content/site.ts`, and components never hardcode copy. Any value starting with `TODO_` is hidden on the page until it's replaced with a real value.

## Contact

[LinkedIn](https://www.linkedin.com/in/ryan-moody321/) · [GitHub](https://github.com/Bayjaj)
