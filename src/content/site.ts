// Single source of copy. Facts come verbatim from docs/CONTENT.md.

export const TODO_RESUME = "TODO_RESUME";
export const TODO_ADVISOR_VIDEO = "TODO_ADVISOR_VIDEO";

export type Link = {
  label: string;
  href: string;
};

export type Identity = {
  name: string;
  pitch: string;
  meta: string;
  github: string;
  email: string;
  linkedin: string;
  resume: string;
  youtube: string;
  portrait: { src: string; width: number; height: number; alt: string };
};

export type Education = {
  school: string;
  degree: string;
  expected: string;
  gpa: string;
  courses: string[];
};

export type Experience = {
  role: string;
  org: string;
  dates: string;
  current: boolean;
  bullets: string[];
  stack: string[];
};

export type Project = {
  title: string;
  pitch: string;
  problem?: string;
  approach?: string;
  role?: string;
  highlights?: string[];
  stack: string[];
  links: Link[];
  metric?: string;
  /** Hand-authored decorative ASCII art for the preview panel. */
  preview: string;
  /** Animation frames for the preview panel; frame 0 is `preview`. All frames share line count and widths. */
  previewFrames: string[];
  previewFps: number;
};

export type AlsoEntry = {
  title: string;
  description: string;
  tagline: string;
};

export type Skills = {
  languages: string[];
  tools: string[];
};

export type Leadership = {
  title: string;
  org: string;
  dates: string;
  description: string;
};

/** Interface copy: labels, headings, buttons. Arrows (↗ ↓) are added by components. */
export type UiCopy = {
  skipLink: string;
  brand: string;
  heroLabel: string;
  titles: { work: string; projects: string; about: string; contact: string };
  nav: { work: string; projects: string; about: string };
  links: { resume: string; github: string; email: string; linkedin: string; youtube: string };
  cta: { projects: string; resume: string; email: string };
  portraitCaption: string;
  /** Accessible name of the focusable ASCII portrait frame. */
  portraitLabel: string;
  /** Caption hint for the ASCII portrait, by primary pointer type. */
  portraitHint: { fine: string; coarse: string };
  now: string;
  gpa: string;
  projectFields: { problem: string; approach: string; role: string };
  also: string;
  skills: { label: string; languages: string; tools: string };
  contactLine: string;
  copyright: string;
  colophon: string;
  /** Mono line on the Open Graph share image. */
  ogTagline: string;
};

export type SiteContent = {
  identity: Identity;
  ui: UiCopy;
  sections: {
    top: string;
    work: string;
    projects: string;
    about: string;
    contact: string;
  };
  education: Education;
  experience: Experience[];
  projects: Project[];
  also: AlsoEntry[];
  skills: Skills;
  leadership: Leadership;
};

export function isTodo(v: string): boolean {
  return v.startsWith("TODO_");
}

/** Drops links whose href is a TODO placeholder. */
export function liveLinks(links: Link[]): Link[] {
  return links.filter((l) => !isTodo(l.href));
}

/** Tag for ASCII art: keeps backslashes literal and drops the wrapping newlines. */
function ascii(s: TemplateStringsArray): string {
  return s.raw[0].replace(/^\n|\n$/g, "");
}

// Decorative ASCII art for the project preview panels (not facts).

/** Pads frames to one shared line count and line width, so cycling them never reflows. */
function normalizeFrames(frames: string[]): string[] {
  const split = frames.map((f) => f.split("\n"));
  const rows = Math.max(...split.map((lines) => lines.length));
  const width = Math.max(...split.flat().map((l) => l.length));
  return split.map((lines) =>
    Array.from({ length: rows }, (_, i) => (lines[i] ?? "").padEnd(width)).join("\n"),
  );
}

const clevrPreview = ascii`
+---+---+---+---+---+---+
| > | . | # | . | . | * |
+---+---+---+---+---+---+
| . | . | # | . | # | . |
+---+---+---+---+---+---+
| . | . | . | . | # | . |
+---+---+---+---+---+---+
   [o_o]   move() turn()
   /|_|\   loop(3) { .. }
`;

const advisorPreview = ascii`
you>   what should I take next
       semester?

tommy> CSSE 4952 + 2 electives ▌


[catalog synced 06:00]
`;

const robloxPreview = ascii`
          __     __
         /  \___/  \
        |  o     o  |~~
         \   vvv   /
       __/'-.___.-'\__
      /  /|       |\  \
[##][##][##][##][##][##][##]
[##][##][##][##][##][##][##]
`;

/** Clevr AI: the robot (arrow = heading) walks around the walls to the goal `*`. */
function makeClevrFrames(): string[] {
  const walls = ["..#..*", "..#.#.", "....#."];
  const path: [number, number, string][] = [
    [0, 0, ">"],
    [0, 1, "v"],
    [1, 1, "v"],
    [2, 1, ">"],
    [2, 2, ">"],
    [2, 3, "^"],
    [1, 3, "^"],
    [0, 3, ">"],
    [0, 4, ">"],
    [0, 5, ">"],
  ];
  const border = "+---+---+---+---+---+---+";
  return path.map(([row, col, heading], step) => {
    const grid = walls.map((cells, r) =>
      `| ${Array.from(cells, (cell, c) => (r === row && c === col ? heading : cell)).join(" | ")} |`,
    );
    const face = step === path.length - 1 ? "[^_^]" : "[o_o]";
    return [
      border,
      grid[0],
      border,
      grid[1],
      border,
      grid[2],
      border,
      `   ${face}   move() turn()`,
      "   /|_|\\   loop(3) { .. }",
    ].join("\n");
  });
}

/** AI Academic Advisor: typewriter loop (12fps). Frame 0 is the finished exchange. */
function makeAdvisorFrames(): string[] {
  const you = "you>   ";
  const q1 = "what should I take next";
  const q2 = "semester?";
  const tommy = "tommy> ";
  const answer = "CSSE 4952 + 2 electives";
  const synced = "[catalog synced 06:00]";
  const frame = (l1: string, l2: string, reply: string, sync: boolean) =>
    [l1, l2, "", reply, "", "", sync ? synced : ""].join("\n");
  const full = (cursor: boolean) =>
    frame(you + q1, "       " + q2, `${tommy}${answer} ${cursor ? "▌" : " "}`, true);
  const frames: string[] = [];
  const push = (f: string, n = 1) => {
    for (let i = 0; i < n; i++) frames.push(f);
  };
  // Hold the finished exchange with a blinking cursor (~3 s).
  for (let i = 0; i < 36; i++) push(full(Math.floor(i / 6) % 2 === 0));
  push(frame("", "", "", false), 6);
  for (let i = 0; i <= q1.length; i++) push(frame(you + q1.slice(0, i), "", "", false));
  for (let i = 1; i <= q2.length; i++) push(frame(you + q1, "       " + q2.slice(0, i), "", false));
  // tommy "thinks", then types the answer.
  for (let i = 0; i < 12; i++) {
    push(frame(you + q1, "       " + q2, i < 4 ? "" : `${tommy} ${(i >> 2) % 2 ? "▌" : " "}`, false));
  }
  for (let i = 1; i <= answer.length; i++) {
    push(frame(you + q1, "       " + q2, `${tommy}${answer.slice(0, i)} ▌`, false));
  }
  push(frame(you + q1, "       " + q2, `${tommy}${answer} ▌`, false), 4);
  return frames;
}

/** Roblox: the dragon flaps and blinks, its tail wags, a highlight runs along the blocks. */
function makeRobloxFrames(): string[] {
  const poses = [
    { up: false, eyes: "o", tail: "~~", shine: -1 },
    { up: true, eyes: "o", tail: "~-", shine: 1 },
    { up: false, eyes: "o", tail: "-~", shine: 3 },
    { up: true, eyes: "o", tail: "~-", shine: 5 },
    { up: false, eyes: "-", tail: "~~", shine: -1 },
    { up: false, eyes: "o", tail: "-~", shine: -1 },
  ];
  const blocks = (shine: number) =>
    Array.from({ length: 7 }, (_, i) => (i === shine ? "[==]" : "[##]")).join("");
  return poses.map(({ up, eyes, tail, shine }) =>
    [
      "          __     __",
      "         /  \\___/  \\",
      `        |  ${eyes}     ${eyes}  |${tail}`,
      "         \\   vvv   /",
      up ? "     \\___/'-.___.-'\\___/" : "       __/'-.___.-'\\__",
      up ? "         /|       |\\" : "      /  /|       |\\  \\",
      blocks(shine),
      blocks(shine < 0 ? -1 : shine + 1),
    ].join("\n"),
  );
}

const clevrFrames = normalizeFrames(makeClevrFrames());
const advisorFrames = normalizeFrames(makeAdvisorFrames());
const robloxFrames = normalizeFrames(makeRobloxFrames());

export const site: SiteContent = {
  identity: {
    name: "Ryan Moody",
    pitch:
      "Software engineer. I build AI tools for students, ship full-stack web apps, and make games played 5.3M+ times.",
    meta: "CS + MS Software Engineering @ University of Detroit Mercy '27 · NCAA D1 soccer captain · Open to SWE roles",
    github: "https://github.com/Bayjaj",
    email: "rpmoody321@gmail.com",
    linkedin: "https://www.linkedin.com/in/ryan-moody321/",
    resume: TODO_RESUME,
    youtube: "https://www.youtube.com/@Yann4dev",
    portrait: {
      src: "/images/portrait.jpg",
      width: 1000,
      height: 935,
      alt: "Ryan Moody taking a corner kick for Detroit Mercy",
    },
  },
  ui: {
    skipLink: "Skip to content",
    brand: "ryan.moody",
    heroLabel: "> whoami",
    titles: {
      work: "Experience",
      projects: "Selected work",
      about: "Off the keyboard",
      contact: "Let's build something",
    },
    nav: { work: "work", projects: "projects", about: "about" },
    links: {
      resume: "resume",
      github: "github",
      email: "email",
      linkedin: "linkedin",
      youtube: "youtube",
    },
    cta: { projects: "view projects", resume: "download resume", email: "email me" },
    portraitCaption: "fig.01 — corner kick, #16",
    portraitLabel: "ASCII portrait — hover, focus or tap to reveal the photo",
    portraitHint: { fine: "hover to decode", coarse: "tap to decode" },
    now: "now",
    gpa: "GPA",
    projectFields: { problem: "problem", approach: "approach", role: "role" },
    also: "also /",
    skills: { label: "skills", languages: "languages", tools: "tools" },
    contactLine: "Open to software engineering roles and internships.",
    copyright: "© 2026 Ryan Moody",
    colophon: "built with Next.js · ascii by hand",
    ogTagline: "software engineer · ai tools · games played 5.3M+ times",
  },
  sections: {
    top: "01 / whoami",
    work: "02 / git log --experience",
    projects: "03 / ls ./projects",
    about: "04 / off-the-keyboard",
    contact: "05 / contact",
  },
  education: {
    school: "University of Detroit Mercy",
    degree: "B.S. Computer Science + M.S. Software Engineering",
    expected: "Apr 2027",
    gpa: "3.60",
    courses: [
      "Software Engineering",
      "Data Structures and Algorithms",
      "Database Systems",
      "Data Mining",
      "C++",
      "Web Technology",
      "Mobile App Development",
    ],
  },
  experience: [
    {
      role: "Undergraduate Research Assistant",
      org: "University of Detroit Mercy",
      dates: "Feb 2026 – Present",
      current: true,
      bullets: [
        "Building Clevr AI with faculty: a 2D + WebXR (Quest 3) platform that teaches programming concepts through puzzle levels, with AI-generated themes matched to each student's interests.",
      ],
      stack: ["three.js", "WebXR", "React", "Vite", "Blockly", "OpenAI API", "Supabase"],
    },
    {
      role: "Web Engineer Intern",
      org: "TiriVelo",
      dates: "Sep 2025 – Dec 2025",
      current: false,
      bullets: [
        "Built modular frontend architecture and reusable UI components with Next.js, React, TypeScript and Tailwind to speed up feature delivery.",
        "Shipped in weekly Agile sprints; validated with Vercel preview deployments; tracked work in GitHub Projects.",
      ],
      stack: ["Next.js", "React", "TypeScript", "Tailwind", "Vercel"],
    },
    {
      role: "IT Intern",
      org: "3-Dimensional Services Group",
      dates: "May 2025 – Aug 2025",
      current: false,
      bullets: [
        "Onboarded 50+ devices, configuring hardware and user security permissions.",
        "Cleaned and standardized device inventory data with SQL to support future live databases.",
      ],
      stack: ["SQL"],
    },
    {
      role: "Computer Science Teaching Assistant",
      org: "University of Detroit Mercy",
      dates: "Jan 2025 – May 2025",
      current: false,
      bullets: [
        "Code-reviewed and graded C++ projects for 40+ students; live project evaluations helped 95% meet requirements.",
      ],
      stack: ["C++"],
    },
  ],
  projects: [
    {
      title: "Clevr AI",
      pitch: "Learn to code by playing, in 2D or VR, in a world themed around what you love.",
      problem:
        "Intro programming concepts (sequence, conditionals, loops) feel abstract to new students.",
      approach:
        "Grid puzzle levels solved by hand, then automated with block code; an AI generates the visual theme from a student's interests; full WebXR mode on Quest 3 with a robot-automation tabletop view.",
      role: "Research assistant with faculty, Feb 2026 – present.",
      stack: ["three.js", "WebXR", "React", "Vite", "Blockly", "OpenAI", "Supabase"],
      links: [
        { label: "Live (2D)", href: "https://educational-games-virid.vercel.app/" },
        { label: "Code", href: "https://github.com/hussein-almohseni/Clevr-AI" },
      ],
      preview: clevrPreview,
      previewFrames: clevrFrames,
      previewFps: 4,
    },
    {
      title: "AI Academic Advisor",
      pitch:
        "A chatbot that answers 'what should I take next semester?' from real, always-current university data.",
      problem:
        "Students wait on advisors for questions the catalog already answers, and the catalog changes.",
      approach:
        "Next.js chat app over a PostgreSQL + pgvector catalog that is re-scraped daily; answers are grounded in degree requirements, prerequisites and offerings, explain their reasoning, and hand off to a human advisor when needed. Evaluated with a golden-question test suite.",
      role: "One of four engineers on the senior design team (client: Dean, University of Detroit Mercy), bi-weekly Scrum.",
      stack: ["Next.js", "TypeScript", "PostgreSQL", "pgvector", "Drizzle", "Zod", "Vitest"],
      links: [
        { label: "Code", href: "https://github.com/MGrygorkiv/Senior-Design-MJR-A" },
        { label: "Watch demo", href: TODO_ADVISOR_VIDEO },
      ],
      preview: advisorPreview,
      previewFrames: advisorFrames,
      previewFps: 12,
    },
    {
      title: "Roblox studio",
      pitch: "Six multiplayer games, 5.37M+ total visits.",
      highlights: [
        "Hatch a Dragon! (2.36M visits)",
        "BRAINROT TAG! (1.83M)",
        "Grow Bamboo For Pandas! (1.07M)",
        "Paint or Die (HSV paint-rarity system, collision-triggered painting, round-based gameplay)",
      ],
      stack: ["Luau", "Rojo", "Wally", "Git", "Figma"],
      links: [
        { label: "Studio site", href: "https://yanns-studios.vercel.app/" },
        { label: "YouTube", href: "https://www.youtube.com/@Yann4dev" },
      ],
      metric: "5.37M+ total visits",
      preview: robloxPreview,
      previewFrames: robloxFrames,
      previewFps: 3,
    },
  ],
  also: [
    {
      title: "Robillion",
      description:
        "Rewards platform (PHP, Vue 3) integrating ad walls and APIs to track task completion without sensitive data; 100,000+ registered users. Grew its community to 125,000+ YouTube subscribers and an 11,000+ member Discord.",
      tagline: "The project that got me into software engineering.",
    },
  ],
  skills: {
    languages: ["TypeScript", "JavaScript", "Python", "C++", "Java", "Lua/Luau", "PHP", "SQL"],
    tools: [
      "React",
      "Next.js",
      "Tailwind",
      "three.js",
      "PostgreSQL",
      "Supabase",
      "Vercel",
      "Git",
      "Postman",
      "Rojo",
      "Figma",
    ],
  },
  leadership: {
    title: "NCAA Division I Men's Soccer — Team captain",
    org: "University of Detroit Mercy",
    dates: "Aug 2023 – Present",
    description:
      "Selected for the leadership council, guiding tactical decisions and player support on and off the field.",
  },
};
