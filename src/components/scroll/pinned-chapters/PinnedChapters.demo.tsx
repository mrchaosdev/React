import { useRef } from "react";
import { PinnedChapters } from "./PinnedChapters";

const CHAPTERS = [
  { title: "Sketch", tone: "var(--surface)" },
  { title: "Prototype", tone: "var(--surface-2)" },
  { title: "Ship", tone: "var(--surface-3)" },
].map(({ title, tone }) => ({
  title,
  content: (
    <div className="flex size-full items-end p-6 sm:p-10" style={{ background: tone }}>
      <h3 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">{title}</h3>
    </div>
  ),
}));

export default function PinnedChaptersDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      aria-label="Scrollable demo"
      className="relative h-[420px] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)]"
    >
      <PinnedChapters height={420} container={scrollRef} chapters={CHAPTERS} />
    </div>
  );
}
