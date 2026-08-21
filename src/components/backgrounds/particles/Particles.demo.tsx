import { Particles } from "./Particles";

export default function ParticlesDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="relative h-64 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <Particles count={70} />
        <p className="pointer-events-none relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          drifting
        </p>
      </div>
      <div className="relative h-64 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
        <Particles count={70} connect repel color="var(--secondary)" />
        <p className="pointer-events-none relative grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
          connected + repel
        </p>
      </div>
    </div>
  );
}
