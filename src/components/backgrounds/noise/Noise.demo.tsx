import { Noise } from "./Noise";

export default function NoiseDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[linear-gradient(140deg,var(--primary),var(--secondary))]">
        <Noise opacity={0.14} />
        <p className="relative grid h-full place-items-center font-mono text-xs text-white/80">
          static grain
        </p>
      </div>
      <div className="relative h-56 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[linear-gradient(140deg,var(--accent),var(--primary))]">
        <Noise opacity={0.18} animate />
        <p className="relative grid h-full place-items-center font-mono text-xs text-white/80">
          film grain
        </p>
      </div>
    </div>
  );
}
