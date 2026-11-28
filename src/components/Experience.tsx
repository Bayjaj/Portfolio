import { site } from "@/content/site";
import { Chip, ChipList } from "./Chip";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";

const { experience, education, ui, sections } = site;

const rowClass = "grid gap-x-8 gap-y-3 border-t border-line py-6 md:grid-cols-[180px_1fr]";

export function Experience() {
  return (
    <section id="work" aria-labelledby="work-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader label={sections.work} title={ui.titles.work} id="work-title" />
        <ol>
          {experience.map((job) => (
            <li key={`${job.org}-${job.dates}`} className={rowClass}>
              <p className={`font-mono text-[12px] ${job.current ? "text-signal" : "text-mute"}`}>
                {job.dates}
                {job.current && (
                  <span className="mt-1 block">
                    <span aria-hidden>● </span>
                    {ui.now}
                  </span>
                )}
              </p>
              <div>
                <h3 className="text-xl font-medium">
                  {job.role} <span className="text-paper-2">· {job.org}</span>
                </h3>
                <ul className="mt-3 space-y-2">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[16px] leading-relaxed text-paper-2">
                      <span aria-hidden className="text-mute">
                        —
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <ChipList items={job.stack} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className={rowClass}>
          <p className="font-mono text-[12px] text-mute">{education.expected}</p>
          <div>
            <h3 className="text-xl font-medium">{education.school}</h3>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-paper-2">
              {education.degree}
              <Chip>
                {ui.gpa} {education.gpa}
              </Chip>
            </p>
            <p className="mt-3 text-[14px] text-mute">{education.courses.join(" · ")}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
