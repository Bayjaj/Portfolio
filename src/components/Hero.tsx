import { isTodo, site } from "@/content/site";
import { AsciiField } from "./ascii/AsciiField";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";
import { Portrait } from "./Portrait";

const { identity, ui } = site;

export function Hero() {
  const hasResume = !isTodo(identity.resume);
  return (
    <section
      id="top"
      aria-labelledby="top-title"
      className="relative flex min-h-[calc(100svh-56px)] items-center overflow-hidden"
    >
      <AsciiField />
      <Container className="relative w-full py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[12px] text-mute">{ui.heroLabel}</p>
            <h1
              id="top-title"
              className="mt-4 text-[clamp(48px,9vw,120px)] font-medium leading-[0.95] tracking-[-0.03em]"
            >
              <DecodeText text={identity.name} />
            </h1>
            <p className="mt-6 max-w-[560px] text-lg text-paper-2 md:text-xl">{identity.pitch}</p>
            <p className="mt-4 font-mono text-[12px] text-mute">{identity.meta}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="rounded-[4px] bg-signal px-4 py-2.5 font-mono text-[13px] text-ink hover:brightness-110"
              >
                {ui.cta.projects}
              </a>
              <a
                href={hasResume ? identity.resume : `mailto:${identity.email}`}
                download={hasResume || undefined}
                className="rounded-[4px] border border-paper px-4 py-2.5 font-mono text-[13px] text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                {hasResume ? ui.cta.resume : ui.cta.email}
              </a>
            </div>
          </div>
          <div className="hidden lg:col-span-5 lg:block">
            {/* lg+ only: lazy, so below lg (display: none) it is never fetched; on lg it is
                the LCP element, hence high fetch priority instead of a global preload. */}
            <div data-slot="ascii-portrait">
              <Portrait fetchPriority="high" sizes="(min-width: 1120px) 420px, (min-width: 1024px) 38vw, 1px" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
