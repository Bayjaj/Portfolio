import { site } from "@/content/site";
import { Container } from "./Container";
import { Portrait } from "./Portrait";
import { SectionHeader } from "./SectionHeader";

const { about, ui } = site;

/** Renders `text`, giving the first occurrence of `phrase` a subtle signal underline. */
function withHighlight(text: string, phrase: string) {
  const at = text.indexOf(phrase);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="underline decoration-signal decoration-2 underline-offset-[6px]">{phrase}</span>
      {text.slice(at + phrase.length)}
    </>
  );
}

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader title={ui.titles.about} id="about-title" />
        <div className="grid items-start gap-12 md:grid-cols-[3fr_2fr]">
          <div>
            <p className="text-lg leading-relaxed text-paper md:text-xl">
              {withHighlight(about.paragraph, about.highlight)}
            </p>
            <dl className="mt-10 grid gap-x-8 gap-y-6 md:grid-cols-2">
              {about.facts.map((f) => (
                <div key={f.label} className="border-t border-line pt-4">
                  <dt className="font-mono text-[12px] text-mute">{f.label}</dt>
                  <dd className="mt-1 text-[16px] text-paper-2">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Lazy: well below the fold. ~40% of the 1120px container on md+, full width
              (capped at 420px) on mobile. */}
          <div data-slot="ascii-portrait" className="mx-auto w-full max-w-[420px] md:max-w-none">
            <Portrait sizes="(min-width: 1120px) 420px, (min-width: 768px) 38vw, (min-width: 452px) 420px, calc(100vw - 32px)" />
          </div>
        </div>
      </Container>
    </section>
  );
}
