import { site } from "@/content/site";
import { AsciiBall } from "./ascii/AsciiBall";
import { ChipList } from "./Chip";
import { Container } from "./Container";
import { Portrait } from "./Portrait";
import { SectionHeader } from "./SectionHeader";

const { leadership, skills, ui, sections } = site;

const skillRows = [
  { label: ui.skills.languages, items: skills.languages },
  { label: ui.skills.tools, items: skills.tools },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader label={sections.about} title={ui.titles.about} id="about-title" />
        <div className="grid gap-10 md:grid-cols-[1fr_1fr]">
          <div>
            <h3 className="text-2xl font-medium">{leadership.title}</h3>
            <p className="mt-2 font-mono text-[12px] text-mute">
              {leadership.org} · {leadership.dates}
            </p>
            <p className="mt-4 text-paper-2">{leadership.description}</p>
            <div className="mt-10">
              <p className="font-mono text-[12px] text-mute">{ui.skills.label}</p>
              <div className="mt-4 space-y-4">
                {skillRows.map((row) => (
                  <div key={row.label}>
                    <p className="mb-2 font-mono text-[11px] text-mute">{row.label}</p>
                    <ChipList items={row.items} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="lg:hidden">
              <Portrait sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <div
              data-slot="ascii-ball"
              aria-hidden
              className="hidden h-[220px] items-center justify-center lg:flex"
            >
              <AsciiBall className="font-mono text-[13px] leading-[1.15] text-paper" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
