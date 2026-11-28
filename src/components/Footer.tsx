import { isTodo, site } from "@/content/site";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";
import { CopyEmail } from "./CopyEmail";

const { identity, ui } = site;

const external = [
  { href: identity.linkedin, label: ui.footerLinks.linkedin },
  { href: identity.github, label: ui.footerLinks.github },
].filter((l) => !isTodo(l.href));

const linkClass = "transition-colors underline-offset-4 hover:text-signal hover:underline";

export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="border-t border-line py-20 md:py-28">
      <Container>
        <h2
          id="contact-title"
          className="text-[clamp(40px,8vw,104px)] font-medium leading-[0.95] tracking-[-0.03em]"
        >
          <DecodeText text={ui.titles.contact} />
        </h2>
        <p className="mt-6 text-lg text-paper-2">{ui.contactLine}</p>
        <div className="mt-10">
          <CopyEmail variant="footer" />
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-lg">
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
        <p className="mt-16 font-mono text-[12px] text-mute">{ui.copyright}</p>
      </Container>
    </footer>
  );
}
