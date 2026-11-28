import { liveLinks, site, type Project } from "@/content/site";
import { AsciiAnimation } from "./ascii/AsciiAnimation";
import { ChipList } from "./Chip";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";

const { projects, also, ui, sections } = site;

const fields = ["problem", "approach", "role"] as const;

function ProjectCard({ project, wide }: { project: Project; wide: boolean }) {
  const links = liveLinks(project.links);
  return (
    <article
      className={`overflow-hidden rounded-[8px] border border-line-2 bg-ink transition-colors hover:border-paper/40 ${
        wide ? "md:col-span-2 md:grid md:grid-cols-[2fr_3fr]" : ""
      }`}
    >
      <div
        data-slot="ascii-preview"
        aria-hidden
        className={`h-[180px] overflow-hidden border-b border-line-2 bg-ink-2 ${
          wide ? "md:h-auto md:min-h-[180px] md:border-b-0 md:border-r" : ""
        }`}
      >
        <AsciiAnimation
          frames={project.previewFrames}
          fps={project.previewFps}
          className="overflow-hidden p-4 font-mono text-[11px] leading-[1.15] text-signal/80"
        />
      </div>
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-2xl font-medium">{project.title}</h3>
          {project.metric && (
            <span className="rounded-[4px] border border-signal/40 px-2 py-0.5 font-mono text-[11px] text-signal">
              {project.metric}
            </span>
          )}
        </div>
        <p className="mt-1 text-paper-2">{project.pitch}</p>
        <dl className="mt-5 space-y-3">
          {fields.map((f) =>
            project[f] ? (
              <div key={f}>
                <dt className="font-mono text-[11px] text-mute">{ui.projectFields[f]}</dt>
                <dd className="mt-0.5 text-[15px] text-paper-2">{project[f]}</dd>
              </div>
            ) : null,
          )}
        </dl>
        {project.highlights && (
          <ul className="mt-5 space-y-1.5">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[15px] text-paper-2">
                <span aria-hidden className="text-mute">
                  —
                </span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5">
          <ChipList items={project.stack} />
        </div>
        {links.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3">
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-[4px] px-3 py-2 font-mono text-[12px] transition-colors ${
                  i === 0
                    ? "bg-signal text-ink hover:brightness-110"
                    : "border border-paper text-paper hover:bg-paper hover:text-ink"
                }`}
              >
                {l.label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader label={sections.projects} title={ui.titles.projects} id="projects-title" />
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.title}
              project={p}
              wide={projects.length % 2 === 1 && i === projects.length - 1}
            />
          ))}
        </div>
        <div className="mt-10 border-t border-line pt-6">
          <p className="font-mono text-[12px] text-mute">{ui.also}</p>
          <ul className="mt-4 space-y-4">
            {also.map((a) => (
              <li key={a.title}>
                <p className="font-medium">{a.title}</p>
                <p className="mt-1 text-[15px] text-paper-2">{a.description}</p>
                <p className="mt-2 font-mono text-[12px] text-mute">{a.tagline}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
