import { useRef } from "react";
import { ClipReveal } from "./ClipReveal";

function Layer({ word, night }: { word: string; night?: boolean }) {
  return (
    <div
      className={night ? "flex size-full items-start justify-end p-6 sm:p-10" : "flex size-full items-end p-6 sm:p-10"}
      style={{
        background: night ? "var(--foreground)" : "var(--surface)",
        color: night ? "var(--background)" : "var(--foreground)",
      }}
    >
      <p className="font-display text-6xl leading-none font-bold tracking-tight sm:text-8xl">{word}</p>
    </div>
  );
}

export default function ClipRevealDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      aria-label="Scrollable demo"
      className="relative h-[420px] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)]"
    >
      <ClipReveal height={420} shape="circle" container={scrollRef} before={<Layer word="Scroll." />} after={<Layer word="Reveal." night />} />
    </div>
  );
}
