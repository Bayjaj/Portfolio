// Single source of copy. Facts come verbatim from docs/CONTENT.md.

export const TODO_RESUME = "TODO_RESUME";
export const TODO_ADVISOR_VIDEO = "TODO_ADVISOR_VIDEO";

export type Link = {
  label: string;
  href: string;
};

export type Picture = { src: string; width: number; height: number; alt: string };

export type Identity = {
  name: string;
  /** Hero line, shown as parts separated by signal dots. */
  heroLine: string[];
  github: string;
  email: string;
  linkedin: string;
  resume: string;
  portrait: Picture;
};

export type Experience = {
  role: string;
  org: string;
  dates: string;
  current: boolean;
  bullets: string[];
  stack: string[];
};

export type ProjectMedia =
  | { kind: "image"; image: Picture }
  | { kind: "collage"; images: Picture[] };

export type Project = {
  title: string;
  timeframe: string;
  story: string;
  stats?: { value: string; label: string }[];
  stack: string[];
  /** Primary "Visit" link. */
  visit: string;
  /** Optional secondary text link; hidden while its href is a TODO. */
  secondary?: Link;
  media: ProjectMedia;
};

export type About = {
  paragraphs: string[];
  /** Phrase inside the paragraphs that gets the subtle signal underline. */
  highlight: string;
  facts: { label: string; value: string }[];
};

/** Interface copy: labels, headings, buttons. Arrows (↗ ↓) are added by components. */
export type UiCopy = {
  skipLink: string;
  brand: string;
  titles: { work: string; projects: string; about: string; contact: string };
  nav: { work: string; projects: string; about: string };
  /** Nav links. */
  links: { resume: string; github: string; email: string };
  /** Footer link labels (resume reuses `links.resume`). */
  footerLinks: { linkedin: string; github: string };
  /** Primary project button. */
  visit: string;
  cta: { projects: string };
  /** Copy-to-clipboard email button. */
  copyEmail: { copied: string; hint: string; announce: string };
  portraitCaption: string;
  /** Accessible name of the focusable ASCII portrait frame. */
  portraitLabel: string;
  /** Caption hint for the ASCII portrait, by primary pointer type. */
  portraitHint: { fine: string; coarse: string };
  now: string;
  /** Labels at the ends of the experience timeline rail. */
  timeline: { top: string; bottom: string };
  contactLine: string;
  copyright: string;
  /** Mono line on the Open Graph share image. */
  ogTagline: string;
};

export type SiteContent = {
  identity: Identity;
  ui: UiCopy;
  experience: Experience[];
  projects: Project[];
  about: About;
};

export function isTodo(v: string): boolean {
  return v.startsWith("TODO_");
}

const roblox = (file: string, alt: string): Picture => ({
  src: `/images/projects/roblox/${file}.jpg`,
  width: 512,
  height: 512,
  alt,
});

export const site: SiteContent = {
  identity: {
    name: "Ryan Moody",
    heroLine: [
      "Senior at University of Detroit Mercy",
      "D1 Soccer Captain",
      "Looking for software engineering roles",
    ],
    github: "https://github.com/Bayjaj",
    email: "rpmoody321@gmail.com",
    linkedin: "https://www.linkedin.com/in/ryan-moody321/",
    resume: TODO_RESUME,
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
    titles: {
      work: "Experience",
      projects: "Projects",
      about: "About me",
      contact: "Let's build something",
    },
    nav: { work: "work", projects: "projects", about: "about" },
    links: { resume: "resume", github: "github", email: "email" },
    footerLinks: { linkedin: "LinkedIn", github: "GitHub" },
    visit: "Visit",
    cta: { projects: "view projects" },
    copyEmail: {
      copied: "copied ✓",
      hint: "click to copy",
      announce: "Email address copied to clipboard",
    },
    portraitCaption: "fig.01 — corner kick",
    portraitLabel: "ASCII smiley — hover, focus or tap to reveal the photo",
    portraitHint: { fine: "hover to say hi", coarse: "tap to say hi" },
    now: "now",
    timeline: { top: "now", bottom: "2025" },
    contactLine: "Open to software engineering roles and internships.",
    copyright: "© 2026 Ryan Moody",
    ogTagline: "software engineer · senior at detroit mercy · d1 soccer captain",
  },
  experience: [
    {
      role: "Undergraduate Research Assistant",
      org: "University of Detroit Mercy",
      dates: "Feb 2026 – Present",
      current: true,
      bullets: [
        "Building Clevr AI with faculty: a 2D + VR platform that teaches programming through puzzle games themed by AI around each student's interests.",
      ],
      stack: ["three.js", "WebXR", "React", "Blockly", "OpenAI API", "Supabase"],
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
  ],
  projects: [
    {
      title: "Clevr AI",
      timeframe: "Feb 2026 – Present",
      story:
        "Students tune out when coding lessons feel generic. Clevr AI turns programming fundamentals into puzzle games themed by AI around each student's own interests, playable in the browser or in VR.",
      stack: ["three.js", "WebXR", "React", "Blockly", "OpenAI"],
      visit: "https://educational-games-virid.vercel.app/",
      media: {
        kind: "image",
        image: {
          src: "/images/projects/clevr-ai.jpg",
          width: 1919,
          height: 1079,
          alt: "Clevr AI level Farmyard Flow: a 3D farm grid next to a block-code automation panel",
        },
      },
    },
    {
      title: "AI Academic Advisor",
      timeframe: "Sep 2026 – Present",
      story:
        "Getting a straight answer about your degree plan usually means waiting for an advising appointment. This assistant answers questions like what to take next or when you'll graduate instantly, grounded in university data that's re-scraped every day.",
      stack: ["Next.js", "TypeScript", "PostgreSQL", "pgvector", "Drizzle"],
      visit: "https://www.udmadvisor.com/",
      secondary: { label: "Watch demo", href: TODO_ADVISOR_VIDEO },
      media: {
        kind: "image",
        image: {
          src: "/images/projects/udm-advisor.jpg",
          width: 1919,
          height: 1079,
          alt: "UDM Advisor Assistant home page with course viewer, degree plans and chatbot",
        },
      },
    },
    {
      title: "Roblox Game Developer",
      timeframe: "May 2025 – Present",
      stats: [
        { value: "5.37M+", label: "total visits" },
        { value: "6", label: "games across different genres" },
      ],
      story:
        "I design, script and publish multiplayer Roblox games end to end, from core gameplay systems to the UI players see.",
      stack: ["Luau", "Rojo", "Git", "Figma"],
      visit: "https://yanns-studios.vercel.app/",
      secondary: { label: "YouTube", href: "https://www.youtube.com/@Yann4dev" },
      media: {
        kind: "collage",
        images: [
          roblox("hatch-a-dragon", "Hatch a Dragon! game icon"),
          roblox("brainrot-tag", "BRAINROT TAG! game icon"),
          roblox("grow-bamboo", "Grow Bamboo For Pandas! game icon"),
          roblox("paint-or-die", "Paint or Die game icon"),
          roblox("back-to-rooms", "Back To Rooms game icon"),
          roblox("race-pandas", "Race Pandas! game icon"),
        ],
      },
    },
  ],
  about: {
    paragraphs: [
      "I'm a senior at the University of Detroit Mercy, finishing a B.S. in Computer Science alongside an M.S. in Software Engineering. I like building things people actually use: learning tools for students, an advising assistant for my university, and games played millions of times.",
      "Off the keyboard, I captain Detroit Mercy's D1 men's soccer team. Leading a locker room runs on the same things good engineering teams do: clear communication, owning the result, and showing up every day.",
    ],
    highlight: "D1 men's soccer team",
    facts: [
      {
        label: "Education",
        value: "B.S. Computer Science + M.S. Software Engineering, University of Detroit Mercy",
      },
      { label: "Graduating", value: "Apr 2027" },
      { label: "Athletics", value: "NCAA D1 men's soccer, team captain" },
      { label: "Currently", value: "Research assistant on Clevr AI" },
    ],
  },
};
