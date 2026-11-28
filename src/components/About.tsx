import { site } from "@/content/site";
import { Container } from "./Container";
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
        <div className="grid gap-12 md:grid-cols-[3fr_2fr]">
          <div className="space-y-6">
            {about.paragraphs.map((p) => (
              <p key={p} className="text-lg leading-relaxed text-paper md:text-xl">
                {withHighlight(p, about.highlight)}
              </p>
            ))}
          </div>
          <dl>
            {about.facts.map((f) => (
              <div key={f.label} className="border-t border-line py-4">
                <dt className="font-mono text-[12px] text-mute">{f.label}</dt>
                <dd className="mt-1 text-[16px] text-paper-2">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
