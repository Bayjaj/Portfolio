import { DecodeText } from "./ascii/DecodeText";

export function SectionHeader({ title, id }: { title: string; id: string }) {
  return (
    <h2
      id={id}
      className="mb-10 font-sans text-[40px] font-medium leading-none tracking-[-0.02em] md:mb-14 md:text-[56px]"
    >
      <DecodeText text={title} />
    </h2>
  );
}
