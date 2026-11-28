import Image from "next/image";
import { site } from "@/content/site";

export function Portrait({ priority = false, sizes }: { priority?: boolean; sizes: string }) {
  const { portrait } = site.identity;
  return (
    <figure>
      <div className="overflow-hidden rounded-[8px] border border-line-2">
        <Image
          src={portrait.src}
          width={portrait.width}
          height={portrait.height}
          alt={portrait.alt}
          sizes={sizes}
          priority={priority}
          className="h-auto w-full"
        />
      </div>
      <figcaption className="mt-3 font-mono text-[11px] text-mute">
        {site.ui.portraitCaption}
      </figcaption>
    </figure>
  );
}
