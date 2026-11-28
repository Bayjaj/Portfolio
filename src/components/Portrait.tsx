import { AsciiPortrait } from "./ascii/AsciiPortrait";

export function Portrait({ sizes }: { sizes: string }) {
  return (
    <figure>
      <AsciiPortrait sizes={sizes} />
    </figure>
  );
}
