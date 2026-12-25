import { useRef } from "react";
import { ScrollSequence } from "./ScrollSequence";

const CAPTIONS = [
  { at: 0, title: "Closed" },
  { at: 0.4, title: "Turning" },
  { at: 0.75, title: "Open" },
];

export default function ScrollSequenceDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      aria-label="Scrollable demo"
      className="relative h-[420px] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)]"
    >
      <ScrollSequence height={420} container={scrollRef} captions={CAPTIONS} />
    </div>
  );
}
