import { DecodeText } from "./ascii/DecodeText";

export function SectionHeader({ label, title, id }: { label: string; title: string; id: string }) {
  return (
    <div className="mb-10 md:mb-14">
      <p className="font-mono text-[12px] tracking-[0.08em] text-mute">{label}</p>
      <h2
        id={id}
        className="mt-3 font-sans text-[40px] font-medium leading-none tracking-[-0.02em] md:text-[56px]"
      >
        <DecodeText text={title} />
      </h2>
    </div>
  );
}
