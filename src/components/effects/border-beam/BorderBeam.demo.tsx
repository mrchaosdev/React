import { BorderBeam } from "./BorderBeam";

export default function BorderBeamDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-sm font-semibold">Default beam</p>
        <p className="mt-2 text-xs text-[var(--muted)]">6s per lap</p>
        <BorderBeam />
      </div>
      <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-sm font-semibold">Two beams</p>
        <p className="mt-2 text-xs text-[var(--muted)]">offset by half a lap</p>
        <BorderBeam duration={4} size={20} />
        <BorderBeam duration={4} size={20} delay={2} color="var(--accent)" secondaryColor="var(--primary)" />
      </div>
    </div>
  );
}
