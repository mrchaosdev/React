import { useRef } from "react";
import { ScrollProgress } from "./ScrollProgress";

export default function ScrollProgressDemo() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full space-y-4">
      <div
        ref={ref}
        className="relative max-h-[50vh] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)]"
      >
        <ScrollProgress target={ref} height={4} />
        <div className="space-y-4 p-6">
          {Array.from({ length: 14 }).map((_, i) => (
            <p key={i} className="text-sm text-[var(--muted)]">
              Line {i + 1} — scroll this panel and watch the bar at its top edge.
            </p>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
        <ScrollProgress variant="ring" target={ref} />
        ring variant, same source
      </div>
    </div>
  );
}
