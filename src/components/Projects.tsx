import Image from "next/image";
import { isTodo, site, type Project, type ProjectMedia } from "@/content/site";
import { ChipList } from "./Chip";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";

const { projects, ui } = site;

// Media panel width: ~55% of the 1072px card on lg+, full card width when stacked.
const SHOT_SIZES =
  "(min-width: 1120px) 590px, (min-width: 1024px) 53vw, (min-width: 768px) calc(100vw - 48px), calc(100vw - 32px)";
const ICON_SIZES = "(min-width: 1120px) 180px, (min-width: 1024px) 17vw, calc((100vw - 96px) / 3)";

function Media({ media }: { media: ProjectMedia }) {
  if (media.kind === "image") {
    const { image } = media;
    return (
      // Whole screenshot, uncropped, centered on the panel like the Roblox collage.
      <div className="flex items-center bg-ink-2 p-4">
        <div className="w-full overflow-hidden rounded-[6px] border border-line-2">
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={SHOT_SIZES}
            className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
          />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center bg-ink-2 p-4">
      <ul className="grid w-full grid-cols-3 gap-2">
        {media.images.map((img) => (
          <li
            key={img.src}
            className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-0.5"
          >
            <Image
              src={img.src}
              alt={img.alt}
              width={img.width}
              height={img.height}
              sizes={ICON_SIZES}
              className="h-auto w-full rounded-[6px]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const secondary = project.secondary && !isTodo(project.secondary.href) ? project.secondary : null;
  return (
    <article className="group overflow-hidden rounded-[8px] border border-line-2 bg-ink transition-colors hover:border-paper/40 lg:grid lg:grid-cols-[55fr_45fr]">
      <Media media={project.media} />
      <div className="p-6 md:p-8">
        <p className="font-mono text-[13px] text-paper-2">{project.timeframe}</p>
        <h3 className="mt-2 text-2xl font-medium md:text-3xl">{project.title}</h3>
        {project.stats && (
          <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
            {project.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-[12px] text-mute">{s.label}</dt>
                <dd className="text-3xl font-medium leading-none text-paper">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-4 text-[17px] leading-relaxed text-paper-2">{project.story}</p>
        <div className="mt-5">
          <ChipList items={project.stack} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={project.visit}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[4px] bg-signal px-3 py-2 font-mono text-[12px] text-ink transition-colors hover:brightness-110"
          >
            {ui.visit}
            <span className="sr-only"> {project.title}</span> <span aria-hidden>↗</span>
          </a>
          {secondary && (
            <a
              href={secondary.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[13px] text-paper-2 underline-offset-4 transition-colors hover:text-paper hover:underline"
            >
              {secondary.label} <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader title={ui.titles.projects} id="projects-title" />
        <div className="grid gap-6 md:gap-8">
          {projects.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </div>
      </Container>
    </section>
  );
}
