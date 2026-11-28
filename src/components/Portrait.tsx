import { site } from "@/content/site";
import { AsciiPortrait } from "./ascii/AsciiPortrait";

export function Portrait({ priority = false, sizes }: { priority?: boolean; sizes: string }) {
  const { portraitCaption, portraitHint } = site.ui;
  return (
    <figure>
      <AsciiPortrait priority={priority} sizes={sizes} />
      <figcaption className="mt-3 font-mono text-[11px] text-mute">
        {portraitCaption}
        <span aria-hidden>
          {" · "}
          <span className="pointer-coarse:hidden">{portraitHint.fine}</span>
          <span className="hidden pointer-coarse:inline">{portraitHint.coarse}</span>
        </span>
      </figcaption>
    </figure>
  );
}
