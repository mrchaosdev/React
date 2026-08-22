import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { DnaHelix } from "./DnaHelix";

const PARAGRAPHS = [
  "This column scrolls on its own. The helix on the right isn't decoration placed next to it — it's reading this column's own scroll position, live.",
  "The bright band is the thumb: it sits at the same fraction down the strand as you are down this text, exactly the job a native scrollbar's thumb does.",
  "The twist itself keeps turning as you go, so the whole thing reads as motion tied to your scrolling rather than an ambient animation running on a timer.",
  "In real use you'd mount it without a container prop, which pins it to the actual viewport edge and tracks the whole page. Here it tracks this one box instead, so the effect stays inside the preview.",
  "Keep scrolling. The thumb is most of the way down the strand now.",
  "That's the bottom. Scroll back up and watch the thumb retrace the same path.",
];

export default function DnaHelixDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-[70vh] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
      <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
        <p className="sticky top-3 z-10 mx-4 flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)] shadow-[var(--shadow-sm)]">
          <ArrowDown className="size-3" />
          scroll this column
        </p>
        {/* Fixed vh spacers, not just paragraph flow — the column has to
            overflow its box regardless of how tall the viewport is, or
            there is nothing to scroll and the helix never moves. */}
        <div className="h-[20vh]" />
        <div className="space-y-16 px-6">
          {PARAGRAPHS.map((text, i) => (
            <p key={i} className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
              {text}
            </p>
          ))}
        </div>
        <div className="h-[60vh]" />
      </div>
      <DnaHelix container={scrollRef} className="shrink-0 border-l border-[var(--border)]" />
    </div>
  );
}
