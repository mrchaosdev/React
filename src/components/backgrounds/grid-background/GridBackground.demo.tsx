import { GridBackground } from "./GridBackground";

export default function GridBackgroundDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <GridBackground />
        <p className="relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          static, faded
        </p>
      </div>
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <GridBackground animate size={28} color="color-mix(in oklab, var(--primary) 30%, transparent)" />
        <p className="relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          drifting, tinted
        </p>
      </div>
    </div>
  );
}
