import { site } from "@/content/site";
import { AsciiField } from "./ascii/AsciiField";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";
import { ChevronDownIcon, GitHubIcon, InstagramIcon, LinkedInIcon, PinIcon } from "./icons";
import { IconLink, outlineButton } from "./IconLink";

const { identity, ui } = site;

const socials = [
  { href: identity.linkedin, label: ui.social.linkedin, Icon: LinkedInIcon },
  { href: identity.github, label: ui.social.github, Icon: GitHubIcon },
  { href: identity.instagram, label: ui.social.instagram, Icon: InstagramIcon },
];

const square = <span aria-hidden className="inline-block h-1.5 w-1.5 shrink-0 bg-signal" />;

export function Hero() {
  const last = identity.highlights.length - 1;
  return (
    <section
      id="top"
      aria-labelledby="top-title"
      className="relative flex min-h-[calc(100svh-56px)] items-center overflow-hidden"
    >
      <AsciiField />
      <Container className="relative w-full py-24">
        <div className="mx-auto flex max-w-[900px] flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-mono text-[13px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-signal/50 bg-signal/10 px-3 py-1 text-paper">
              <span aria-hidden className="relative inline-flex h-2 w-2">
                <span className="node-pulse absolute inset-0 rounded-full bg-signal" />
                <span className="relative h-2 w-2 rounded-full bg-signal" />
              </span>
              {identity.status}
            </span>
            <span aria-hidden className="h-4 w-px bg-line-2" />
            <span className="inline-flex items-center gap-1.5 text-paper-2">
              <PinIcon size={14} />
              {identity.location}
            </span>
          </div>

          <h1
            id="top-title"
            className="mt-6 text-[clamp(56px,11vw,144px)] font-medium leading-[0.95] tracking-[-0.03em]"
          >
            <DecodeText text={identity.name} />
          </h1>

          <p className="mt-4 text-xl font-medium text-paper md:text-3xl">{identity.role}</p>

          {/* Below sm the last item gets its own line (and loses its separator) so the row
              wraps into two clean, centered lines. */}
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[16px] text-paper-2 md:text-[18px]">
            {identity.highlights.map((h, i) => (
              <li
                key={h}
                className={`flex items-center justify-center gap-3 whitespace-nowrap ${
                  i === last ? "w-full sm:w-auto" : ""
                }`}
              >
                {i > 0 && <span className={i === last ? "hidden sm:contents" : "contents"}>{square}</span>}
                {h}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="rounded-[6px] bg-signal px-5 py-2.5 font-mono text-[14px] font-medium leading-5 text-ink transition-[filter] hover:brightness-110"
            >
              {ui.cta.projects}
            </a>
            <a href="#work" className={`${outlineButton} px-5 font-mono text-[14px] font-medium`}>
              {ui.cta.experience}
            </a>
            {/* Icons stay together, so on narrow screens they wrap as one row. */}
            <div className="flex items-center gap-3">
              <span aria-hidden className="mx-1 hidden h-6 w-px bg-line-2 sm:block" />
              {socials.map(({ href, label, Icon }) => (
                <IconLink key={label} href={href} label={label}>
                  <Icon />
                </IconLink>
              ))}
            </div>
          </div>
        </div>
      </Container>
      {/* Out of flow: never shifts the centered block. Hidden on short viewports where it
          would collide with the actions. */}
      <div
        aria-hidden
        data-slot="scroll-cue"
        className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 font-mono text-[12px] text-mute [@media(min-height:640px)]:flex"
      >
        {ui.scrollCue}
        <ChevronDownIcon className="scroll-bob" />
      </div>
    </section>
  );
}
