import { DotGrid } from "./DotGrid";

export default function DotGridDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <DotGrid />
        <p className="pointer-events-none relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          static dots
        </p>
      </div>
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <DotGrid spotlight color="var(--primary)" size={18} />
        <p className="pointer-events-none relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          move the pointer
        </p>
      </div>
    </div>
  );
}
