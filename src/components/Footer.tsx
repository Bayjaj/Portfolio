import { isTodo, site } from "@/content/site";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";
import { CopyEmail } from "./CopyEmail";
import { IconLink, outlineButton } from "./IconLink";
import { DiscordIcon, GitHubIcon, InstagramIcon, LinkedInIcon } from "./icons";

const { identity, ui } = site;

const social = [
  { href: identity.linkedin, label: ui.social.linkedin, Icon: LinkedInIcon },
  { href: identity.github, label: ui.social.github, Icon: GitHubIcon },
  { href: identity.instagram, label: ui.social.instagram, Icon: InstagramIcon },
  { href: identity.discord, label: ui.social.discord, Icon: DiscordIcon },
].filter((l) => !isTodo(l.href));

export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="border-t border-line py-12 md:py-16">
      <Container>
        <h2
          id="contact-title"
          className="text-[clamp(32px,5vw,64px)] font-medium leading-[0.95] tracking-[-0.03em]"
        >
          <DecodeText text={ui.titles.contact} />
        </h2>
        <ul className="mt-8 flex flex-wrap items-center gap-3">
          <li>
            <CopyEmail />
          </li>
          {social.map(({ href, label, Icon }) => (
            <li key={label}>
              <IconLink href={href} label={label}>
                <Icon />
              </IconLink>
            </li>
          ))}
          {!isTodo(identity.resume) && (
            <li>
              <a href={identity.resume} download className={`${outlineButton} gap-1.5 px-4 font-mono text-[14px]`}>
                {ui.links.resume}
                <span aria-hidden>↓</span>
              </a>
            </li>
          )}
        </ul>
        <p className="mt-10 font-mono text-[12px] text-mute">{ui.copyright}</p>
      </Container>
    </footer>
  );
}
