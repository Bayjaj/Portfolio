# Content source (verbatim facts for `src/content/site.ts`)

Do not invent facts. Anything not here is a `TODO_*` value.

## Identity
- Name: Ryan Moody
- Hero (centered):
  - Status pill: "Looking for work"
  - Location: "Royal Oak, MI"
  - Role (under the name): "Software Engineer"
  - Highlights row: "Detroit Mercy" · "Graduating April 2028" · "D1 Soccer Captain"
  - Actions: "Projects" (#projects, primary) · "Experience" (#work, outline) · icon links LinkedIn, GitHub
- Instagram: https://www.instagram.com/ryan_moody4/ (footer only)
- No age anywhere.
- Discord: https://discordapp.com/users/337273125332844544 (footer only)
- GitHub: https://github.com/Bayjaj
- Email: rpmoody321@gmail.com · LinkedIn: https://www.linkedin.com/in/ryan-moody321/
- Resume PDF: TODO_RESUME (Ryan is preparing it). Until then every resume link is hidden; when it exists it will be `public/resume.pdf`.
- Portrait: `public/images/portrait.jpg` (1000x935, night-match photo: Ryan taking a corner kick for the Titans). Alt: "Ryan Moody taking a corner kick for Detroit Mercy".
- OG tagline: "software engineer · senior at detroit mercy · d1 soccer captain"

## Experience (newest first) — exactly these three
1. **Undergraduate Research Assistant** — University of Detroit Mercy (logo `public/images/logos/udm.png`) · Feb 2026 – Present (current)
   - Co-develop Clevr AI, a browser and VR platform built with React, three.js, and WebXR that teaches programming fundamentals through games with AI-generated themes based on each student's interests.
   - Collaborate with faculty in an Agile workflow, planning and reviewing progress in weekly scrum meetings.
   - Conduct user studies with novice programmers, running pre- and post-tests and logging in-game data to measure learning gains.
   - Stack: three.js, WebXR, React, Blockly, OpenAI API, Supabase
2. **Web Engineer Intern** — TiriVelo (logo `public/images/logos/tirivelo.png`) · Sep 2025 – Dec 2025
   - Built modular frontend architecture and reusable UI components with Next.js, React, TypeScript and Tailwind to speed up feature delivery.
   - Shipped in weekly Agile sprints; validated with Vercel preview deployments; tracked work in GitHub Projects.
   - Stack: Agile, Next.js, React, TypeScript
3. **IT Intern** — 3-Dimensional Services Group (logo `public/images/logos/3dsg.png`) · May 2025 – Aug 2025
   - Onboarded 50+ devices, configuring hardware and user security permissions.
   - Cleaned and standardized device inventory data with SQL to support future live databases.
   - Stack: SQL, Hardware

## Projects (in this order; every project has ONE primary "Visit" link, no code links)
1. **Clevr AI** · Feb 2026 – Present
   - Story: "Students tune out when coding lessons feel generic. Clevr AI turns programming fundamentals into puzzle games themed by AI around each student's own interests, playable in the browser or in VR."
   - Stack: three.js, WebXR, React, Blockly, OpenAI
   - Visit: https://educational-games-portfolio.vercel.app/
   - Image: `public/images/projects/clevr-ai.jpg` (1919x1079 screenshot, level "Farmyard Flow"). Alt: "Clevr AI level Farmyard Flow: a 3D farm grid next to a block-code automation panel".
2. **AI Academic Advisor** · Sep 2026 – Present
   - Story: "An AI advising chatbot for Detroit Mercy, grounded in real university course, schedule, and advising data that's updated nightly, so students get accurate answers about what to take next and when they'll graduate."
   - Stack: Next.js, TypeScript, PostgreSQL
   - Visit: https://www.udmadvisor.com/
   - Optional demo video: TODO_ADVISOR_VIDEO (secondary "Watch demo" link only when present)
   - Image: `public/images/projects/udm-advisor.jpg` (1919x1079 screenshot of the UDM Advisor Assistant home page). Alt: "UDM Advisor Assistant home page with course viewer, degree plans and chatbot".
3. **Roblox Game Developer** · May 2025 – Present
   - Stats: "5.37M+" total visits · "6" games across different genres
   - Story: "From planning to publishing, I develop complete multiplayer experiences built for players of all ages, on any device. I share what I've learned along the way on my YouTube channel, linked below."
   - Stack: Luau, Figma, Blender
   - Visit: https://yanns-studios.vercel.app/ · secondary link: YouTube https://www.youtube.com/@Yann4dev, shown as a YouTube icon button (YouTube appears ONLY here)
   - Collage images (square, 512x512) in `public/images/projects/roblox/`: hatch-a-dragon, brainrot-tag, grow-bamboo, paint-or-die, back-to-rooms, race-pandas (.jpg). Alts: "Hatch a Dragon! game icon", "BRAINROT TAG! game icon", "Grow Bamboo For Pandas! game icon", "Paint or Die game icon", "Back To Rooms game icon", "Race Pandas! game icon".

## About me
- Paragraphs (two, no underline):
  1. "I'm a CS and Software Engineering student at Detroit Mercy and the captain of our D1 men's soccer team. I love building projects with real use cases that make a difference for others, whether that's a game, a learning tool, or a product for my university. Game development has been a big focus of mine, but it's far from the only thing I build."
  2. "Through being a teaching assistant, developing learning games for students, and creating educational YouTube content, I've discovered that I love teaching and inspiring others. I'm a hungry learner who loves keeping up with where technology is headed, and I'm always ready to dive into something new."
- Right column: the portrait (ASCII smiley that reveals the soccer photo on hover/tap). The portrait no longer appears in the hero.
- Facts (label → value):
  - Education → B.S. Computer Science + M.S. Software Engineering, University of Detroit Mercy
  - Graduating → two lines: "Undergraduate April 2027" / "Graduate April 2028"
  - Athletics → NCAA D1 men's soccer, team captain
  - Currently → Research assistant on Clevr AI

## Removed (do not render anywhere)
the old hero list ("Senior at University of Detroit Mercy" as a bullet), the portrait "fig.01" caption, the big email address in the footer, the "Open to software engineering roles and internships." line, Teaching Assistant role as an experience entry (mentioning it in the About paragraph is fine), education-as-a-role row, skills/languages/tools lists, GPA, course list, code/repo links, "built with" footer line, YouTube outside the Roblox project.
