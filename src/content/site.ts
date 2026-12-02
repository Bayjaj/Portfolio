// Single source of copy. Facts come verbatim from docs/CONTENT.md.

export const TODO_RESUME = "TODO_RESUME";
export const TODO_ADVISOR_VIDEO = "TODO_ADVISOR_VIDEO";

export type Link = {
  label: string;
  href: string;
  /** When set, the link renders as an icon button and `label` is its accessible name. */
  icon?: "youtube";
};

export type Picture = { src: string; width: number; height: number; alt: string };

export type Identity = {
  name: string;
  /** Hero status pill. */
  status: string;
  location: string;
  /** Shown under the name in the hero. */
  role: string;
  /** Hero highlights row, separated by signal squares. */
  highlights: string[];
  github: string;
  email: string;
  linkedin: string;
  /** Footer only. */
  discord: string;
  /** Hero only. */
  instagram: string;
  resume: string;
  portrait: Picture;
};

export type Experience = {
  role: string;
  org: string;
  /** Company logo (160×160 PNG, white background), shown as a 44px tile. */
  logo: { src: string; alt: string };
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
  /** Optional secondary link (text or icon button); hidden while its href is a TODO. */
  secondary?: Link;
  media: ProjectMedia;
};

export type About = {
  /** Rendered as separate paragraphs, in order. */
  paragraphs: string[];
  /** A value may contain "\n" for a line break. */
  facts: { label: string; value: string }[];
};

/** Interface copy: labels, headings, buttons. Arrows (↗ ↓) are added by components. */
export type UiCopy = {
  skipLink: string;
  brand: string;
  titles: { work: string; projects: string; about: string; contact: string };
  nav: { work: string; projects: string; about: string };
  /** Resume text link (nav + footer) and the footer email button label. */
  links: { resume: string; email: string };
  /** Accessible names of the brand icon links (nav, hero, footer). */
  social: { github: string; linkedin: string; discord: string; instagram: string };
  /** Primary project button. */
  visit: string;
  /** Hero action buttons. */
  cta: { projects: string; experience: string };
  /** Hero scroll cue. */
  scrollCue: string;
  /** Copy-to-clipboard email button. */
  copyEmail: { copied: string; announce: string };
  /** Accessible name of the focusable ASCII portrait frame. */
  portraitLabel: string;
  /** Caption hint for the ASCII portrait, by primary pointer type. */
  portraitHint: { fine: string; coarse: string };
  now: string;
  /** Labels at the ends of the experience timeline rail. */
  timeline: { top: string; bottom: string };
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
    status: "Looking for work",
    location: "Royal Oak, MI",
    role: "Software Engineer",
    highlights: ["Detroit Mercy", "Graduating April 2028", "D1 Soccer Captain"],
    github: "https://github.com/Bayjaj",
    email: "rpmoody321@gmail.com",
    linkedin: "https://www.linkedin.com/in/ryan-moody321/",
    discord: "https://discordapp.com/users/337273125332844544",
    instagram: "https://www.instagram.com/ryan_moody4/",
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
    links: { resume: "resume", email: "email" },
    social: { github: "GitHub", linkedin: "LinkedIn", discord: "Discord", instagram: "Instagram" },
    visit: "Visit",
    cta: { projects: "Projects", experience: "Experience" },
    scrollCue: "scroll",
    copyEmail: {
      copied: "copied ✓",
      announce: "Email address copied to clipboard",
    },
    portraitLabel: "ASCII smiley — hover, focus or tap to reveal the photo",
    portraitHint: { fine: "hover to say hi", coarse: "tap to say hi" },
    now: "now",
    timeline: { top: "now", bottom: "2025" },
    copyright: "© 2026 Ryan Moody",
    ogTagline: "software engineer · senior at detroit mercy · d1 soccer captain",
  },
  experience: [
    {
      role: "Undergraduate Research Assistant",
      org: "University of Detroit Mercy",
      logo: { src: "/images/logos/udm.png", alt: "University of Detroit Mercy logo" },
      dates: "Feb 2026 – Present",
      current: true,
      bullets: [
        "Co-develop Clevr AI, a browser and VR platform built with React, three.js, and WebXR that teaches programming fundamentals through games with AI-generated themes based on each student's interests.",
        "Collaborate with faculty in an Agile workflow, planning and reviewing progress in weekly scrum meetings.",
        "Conduct user studies with novice programmers, running pre- and post-tests and logging in-game data to measure learning gains.",
      ],
      stack: ["three.js", "WebXR", "React", "Blockly", "OpenAI API", "Supabase"],
    },
    {
      role: "Web Engineer Intern",
      org: "TiriVelo",
      logo: { src: "/images/logos/tirivelo.png", alt: "TiriVelo logo" },
      dates: "Sep 2025 – Dec 2025",
      current: false,
      bullets: [
        "Built modular frontend architecture and reusable UI components with Next.js, React, TypeScript and Tailwind to speed up feature delivery.",
        "Shipped in weekly Agile sprints; validated with Vercel preview deployments; tracked work in GitHub Projects.",
      ],
      stack: ["Agile", "Next.js", "React", "TypeScript"],
    },
    {
      role: "IT Intern",
      org: "3-Dimensional Services Group",
      logo: { src: "/images/logos/3dsg.png", alt: "3-Dimensional Services Group logo" },
      dates: "May 2025 – Aug 2025",
      current: false,
      bullets: [
        "Onboarded 50+ devices, configuring hardware and user security permissions.",
        "Cleaned and standardized device inventory data with SQL to support future live databases.",
      ],
      stack: ["SQL", "Hardware"],
    },
  ],
  projects: [
    {
      title: "Clevr AI",
      timeframe: "Feb 2026 – Present",
      story:
        "Students tune out when coding lessons feel generic. Clevr AI turns programming fundamentals into puzzle games themed by AI around each student's own interests, playable in the browser or in VR.",
      stack: ["three.js", "WebXR", "React", "Blockly", "OpenAI"],
      visit: "https://educational-games-portfolio.vercel.app/",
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
        "An AI advising chatbot for Detroit Mercy, grounded in real university course, schedule, and advising data that's updated nightly, so students get accurate answers about what to take next and when they'll graduate.",
      stack: ["Next.js", "TypeScript", "PostgreSQL"],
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
        "From planning to publishing, I develop complete multiplayer experiences built for players of all ages, on any device. I share what I've learned along the way on my YouTube channel, linked below.",
      stack: ["Luau", "Figma", "Blender"],
      visit: "https://yanns-studios.vercel.app/",
      secondary: { label: "YouTube channel", href: "https://www.youtube.com/@Yann4dev", icon: "youtube" },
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
      "I'm a CS and Software Engineering student at Detroit Mercy and the captain of our D1 men's soccer team. I love building projects with real use cases that make a difference for others, whether that's a game, a learning tool, or a product for my university. Game development has been a big focus of mine, but it's far from the only thing I build.",
      "Through being a teaching assistant, developing learning games for students, and creating educational YouTube content, I've discovered that I love teaching and inspiring others. I'm a hungry learner who loves keeping up with where technology is headed, and I'm always ready to dive into something new.",
    ],
    facts: [
      {
        label: "Education",
        value: "B.S. Computer Science + M.S. Software Engineering, University of Detroit Mercy",
      },
      { label: "Graduating", value: "Undergraduate April 2027\nGraduate April 2028" },
      { label: "Athletics", value: "NCAA D1 men's soccer, team captain" },
      { label: "Currently", value: "Research assistant on Clevr AI" },
    ],
  },
};
