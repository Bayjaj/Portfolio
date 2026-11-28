import { site } from "@/content/site";
import { AsciiField } from "./ascii/AsciiField";
import { DecodeText } from "./ascii/DecodeText";
import { Container } from "./Container";
import { Portrait } from "./Portrait";

const { identity, ui } = site;

export function Hero() {
  const parts = identity.heroLine;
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
            <h1
              id="top-title"
              className="text-[clamp(48px,9vw,120px)] font-medium leading-[0.95] tracking-[-0.03em]"
            >
              <DecodeText text={identity.name} />
            </h1>
            <p className="mt-6 max-w-[640px] text-lg leading-snug text-paper-2 md:text-2xl">
              {parts.map((part, i) => (
                <span key={part}>
                  {/* Each part stays on one line (below 375px the longest part would not
                      fit, so it may wrap); the dot travels with the part before it. */}
                  <span className="min-[375px]:whitespace-nowrap">
                    {part}
                    {i < parts.length - 1 && (
                      <>
                        <span className="sr-only">,</span>{" "}
                        <span aria-hidden className="text-signal">
                          ·
                        </span>
                      </>
                    )}
                  </span>
                  {i < parts.length - 1 && " "}
                </span>
              ))}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="rounded-[4px] bg-signal px-4 py-2.5 font-mono text-[13px] text-ink hover:brightness-110"
              >
                {ui.cta.projects}
              </a>
            </div>
            {/* Below lg the portrait follows the CTAs. Lazy is safe: the photo is transparent
                until revealed (the smiley canvas is what shows), so it is never the LCP
                element; on lg+ this copy is display: none and never fetched. */}
            <div data-slot="ascii-portrait" className="mt-12 w-full max-w-[420px] lg:hidden">
              <Portrait sizes="(min-width: 1024px) 1px, (min-width: 452px) 420px, calc(100vw - 32px)" />
            </div>
          </div>
          <div className="hidden lg:col-span-5 lg:block">
            <div data-slot="ascii-portrait">
              <Portrait sizes="(min-width: 1120px) 420px, (min-width: 1024px) 38vw, 1px" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
