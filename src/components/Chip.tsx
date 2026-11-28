export function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-[4px] border border-line-2 px-2 py-0.5 font-mono text-[11px] text-paper-2">
      {children}
    </span>
  );
}

export function ChipList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item}>
          <Chip>{item}</Chip>
        </li>
      ))}
    </ul>
  );
}
