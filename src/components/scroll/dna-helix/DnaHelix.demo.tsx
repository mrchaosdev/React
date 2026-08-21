import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { DnaHelix } from "./DnaHelix";

export default function DnaHelixDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[70vh] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]"
    >
      <p className="sticky top-3 z-10 mx-auto flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)] shadow-[var(--shadow-sm)]">
        <ArrowDown className="size-3" />
        scroll inside this panel — rotation follows position, not a clock
      </p>

      <div className="h-[15vh]" />
      <DnaHelix className="mx-auto h-[130vh] w-40" turns={4} />
      <div className="h-[15vh]" />
    </div>
  );
}
