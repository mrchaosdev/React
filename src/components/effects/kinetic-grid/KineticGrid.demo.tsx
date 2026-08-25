import { KineticGrid } from "./KineticGrid";

export default function KineticGridDemo() {
  return (
    <KineticGrid className="w-full max-w-2xl">
      <div className="flex min-h-64 flex-col justify-end p-8">
        <p className="font-mono text-xs tracking-[0.22em] text-[var(--primary)] uppercase">Perspective field</p>
        <h3 className="mt-4 text-3xl font-black tracking-tight">Kinetic grid tunnel</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">A CSS perspective grid for cyber heroes, terminal layouts and product launch sections.</p>
      </div>
    </KineticGrid>
  );
}
