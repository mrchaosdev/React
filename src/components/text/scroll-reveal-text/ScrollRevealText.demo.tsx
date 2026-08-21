import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { ScrollRevealText } from "./ScrollRevealText";

export default function ScrollRevealTextDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[70vh] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-6"
    >
      <p className="sticky top-0 z-10 mx-auto mb-6 flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)] shadow-[var(--shadow-sm)]">
        <ArrowDown className="size-3" />
        scroll this box
      </p>
      <div className="h-[35vh]" />
      <ScrollRevealText
        text="Every word wakes up as it passes the reading line, then stays lit."
        className="text-2xl leading-relaxed font-semibold tracking-tight sm:text-3xl"
        container={scrollRef}
      />
      <div className="h-[55vh]" />
    </div>
  );
}
