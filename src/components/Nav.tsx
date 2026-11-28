import { isTodo, site } from "@/content/site";
import { Container } from "./Container";
import { CopyEmail } from "./CopyEmail";
import { GitHubIcon } from "./icons";

const { identity, ui } = site;

const sectionLinks = [
  { href: "#work", label: ui.nav.work },
  { href: "#projects", label: ui.nav.projects },
  { href: "#about", label: ui.nav.about },
];

const linkClass = "transition-colors hover:text-paper";

export function Nav() {
  return (
    <>
      <a
        href="#work"
        className="sr-only rounded-[4px] bg-signal px-3 py-2 font-mono text-[13px] text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
      >
        {ui.skipLink}
      </a>
      <header className="sticky top-0 z-50 h-14 border-b border-line bg-ink/85 backdrop-blur-sm">
        <Container className="flex h-full items-center justify-between">
          <a href="#top" className="font-mono text-[14px]">
            {ui.brand}
            <span aria-hidden className="cursor-blink text-signal">
              _
            </span>
          </a>
          <nav>
            <ul className="flex items-center gap-5 font-mono text-[12px] text-mute">
              {sectionLinks.map((l) => (
                <li key={l.href} className="hidden md:block">
                  <a href={l.href} className={linkClass}>
                    {l.label}
                  </a>
                </li>
              ))}
              <li aria-hidden className="hidden h-4 w-px bg-line-2 md:block" />
              {!isTodo(identity.resume) && (
                <li className="hidden md:block">
                  <a href={identity.resume} download className={linkClass}>
                    {ui.links.resume} <span aria-hidden>↓</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={identity.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ui.social.github}
                  className={`${linkClass} flex items-center`}
                >
                  <GitHubIcon />
                </a>
              </li>
              <li>
                <CopyEmail variant="nav" />
              </li>
            </ul>
          </nav>
        </Container>
      </header>
    </>
  );
}
