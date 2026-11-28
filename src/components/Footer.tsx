import { isTodo, site } from "@/content/site";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";

const { identity, ui, sections } = site;

const external = [
  { href: identity.linkedin, label: ui.links.linkedin },
  { href: identity.github, label: ui.links.github },
  { href: identity.youtube, label: ui.links.youtube },
].filter((l) => !isTodo(l.href));

const linkClass = "transition-colors underline-offset-4 hover:text-signal hover:underline";

export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="border-t border-line py-20 md:py-28">
      <Container>
        <p className="font-mono text-[12px] tracking-[0.08em] text-mute">{sections.contact}</p>
        <h2
          id="contact-title"
          className="mt-4 text-[clamp(40px,8vw,104px)] font-medium leading-[0.95] tracking-[-0.03em]"
        >
          <DecodeText text={ui.titles.contact} />
        </h2>
        <p className="mt-6 text-paper-2">{ui.contactLine}</p>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-lg">
          <li>
            <a href={`mailto:${identity.email}`} className={linkClass}>
              {identity.email}
            </a>
          </li>
          {external.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {l.label} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
          {!isTodo(identity.resume) && (
            <li>
              <a href={identity.resume} download className={linkClass}>
                {ui.links.resume} <span aria-hidden>↓</span>
              </a>
            </li>
          )}
        </ul>
        <div className="mt-16 flex flex-wrap justify-between gap-4 font-mono text-[11px] text-mute">
          <p>{ui.copyright}</p>
          <p>{ui.colophon}</p>
        </div>
      </Container>
    </footer>
  );
}
