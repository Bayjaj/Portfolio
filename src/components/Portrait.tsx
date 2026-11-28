import { site } from "@/content/site";
import { AsciiPortrait } from "./ascii/AsciiPortrait";

export function Portrait({ fetchPriority, sizes }: { fetchPriority?: "high"; sizes: string }) {
  const { portraitCaption, portraitHint } = site.ui;
  return (
    <figure>
      <AsciiPortrait fetchPriority={fetchPriority} sizes={sizes} />
      <figcaption className="mt-3 font-mono text-[11px] text-mute">
        {/* Solid ink plate so the hero field never runs behind the caption; the negative
            margins cancel the padding, so the text stays exactly where it was. */}
        <span className="-mx-1.5 -my-0.5 inline-block bg-ink px-1.5 py-0.5">
          {portraitCaption}
          <span aria-hidden>
            {" · "}
            <span className="pointer-coarse:hidden">{portraitHint.fine}</span>
            <span className="hidden pointer-coarse:inline">{portraitHint.coarse}</span>
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
