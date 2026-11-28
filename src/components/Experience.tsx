import Image from "next/image";
import { site } from "@/content/site";
import { ChipList } from "./Chip";
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { TimelineRail } from "./TimelineRail";

const { experience, ui } = site;

/*
 * Rail geometry. Mobile: rail column 24px (centre 12px); dates sit above the role, so the
 * node lines up with the title at 20px (dates line) + 6px (gap) + 14px (half the 28px
 * title line) = 40px. md+: columns 180px | 40px | content (rail centre 200px); the title's
 * 32px line starts the row, so the node centre is at 16px. Each row (except the last)
 * draws the track segment from its node down to the next row's node: rows stack without
 * margins, so a segment of 100% row height ends exactly on the next node.
 */
const rail = "left-[12px] md:left-[200px]";
const nodeTop = "top-[33px] md:top-[9px]"; // node centre − 7px
const trackTop = "top-[40px] md:top-[16px]";

export function Experience() {
  return (
    <section id="work" aria-labelledby="work-title" className="py-20 md:py-28">
      <Container>
        <SectionHeader title={ui.titles.work} id="work-title" />
        <TimelineRail>
          <ol>
            {experience.map((job, i) => {
              const first = i === 0;
              const last = i === experience.length - 1;
              return (
                <li
                  key={`${job.org}-${job.dates}`}
                  className={`relative grid grid-cols-[24px_1fr] gap-x-4 gap-y-1.5 md:grid-cols-[180px_40px_1fr] md:gap-x-0 md:gap-y-0 ${
                    last ? "" : "pb-14"
                  }`}
                >
                  {!last && (
                    <span
                      aria-hidden
                      className={`absolute ${trackTop} h-full w-[2px] -translate-x-1/2 bg-line-2 ${rail}`}
                    >
                      <span
                        data-fill
                        className="absolute inset-0 origin-top scale-y-0 bg-signal motion-reduce:scale-y-100"
                      />
                    </span>
                  )}
                  {first && (
                    <span
                      aria-hidden
                      className={`absolute top-[7px] -translate-x-1/2 whitespace-nowrap font-mono text-[12px] leading-4 text-mute md:-top-[17px] ${rail}`}
                    >
                      {ui.timeline.top}
                    </span>
                  )}
                  {last && (
                    <span
                      aria-hidden
                      className={`absolute top-[57px] -translate-x-1/2 whitespace-nowrap font-mono text-[12px] leading-4 text-mute md:top-[33px] ${rail}`}
                    >
                      {ui.timeline.bottom}
                    </span>
                  )}
                  <span
                    aria-hidden
                    data-node
                    className={`absolute ${nodeTop} size-[14px] -translate-x-1/2 rounded-full ${rail} ${
                      job.current
                        ? "bg-signal"
                        : "border-2 border-paper-2 bg-ink transition-colors duration-300 data-[passed=true]:border-signal motion-reduce:border-signal"
                    }`}
                  >
                    {job.current && <span className="node-pulse absolute inset-0 rounded-full bg-signal" />}
                  </span>

                  <p
                    className={`col-start-2 row-start-1 flex flex-wrap items-center gap-2 font-mono text-[13px] leading-5 md:col-start-1 md:flex-col md:items-start md:gap-1.5 md:pt-1.5 md:pr-4 ${
                      job.current ? "text-signal" : "text-paper-2"
                    }`}
                  >
                    <span>{job.dates}</span>
                    {job.current && (
                      <span className="rounded-[4px] border border-signal/50 px-1.5 text-[12px] leading-[18px]">
                        {ui.now}
                      </span>
                    )}
                  </p>
                  <div className="col-start-2 row-start-2 min-w-0 md:col-start-3 md:row-start-1">
                    {/* Logo tile left of the title + org; its top edge lines up with the title's. */}
                    <div className="flex items-start gap-4">
                      <Image
                        src={job.logo.src}
                        alt={job.logo.alt}
                        width={44}
                        height={44}
                        className="size-11 shrink-0 overflow-hidden rounded-[8px] ring-1 ring-line-2"
                      />
                      <div className="min-w-0">
                        <h3 className="text-xl font-medium leading-7 text-paper md:text-2xl md:leading-8">
                          {job.role}
                        </h3>
                        <p className="mt-1 text-paper-2">{job.org}</p>
                      </div>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {job.bullets.map((b) => (
                        <li key={b} className="flex gap-3 text-[16px] leading-relaxed text-paper-2">
                          {/* 6px signal square centred on the first 26px line: (26 − 6) / 2. */}
                          <span aria-hidden className="mt-[10px] size-1.5 shrink-0 bg-signal" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5">
                      <ChipList items={job.stack} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </TimelineRail>
      </Container>
    </section>
  );
}
