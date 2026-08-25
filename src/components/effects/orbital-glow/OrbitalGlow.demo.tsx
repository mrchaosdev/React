import { OrbitalGlow } from "./OrbitalGlow";

export default function OrbitalGlowDemo() {
  return (
    <div className="w-full max-w-xl rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)]">
      <OrbitalGlow>
        <div className="p-8 text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--primary)] uppercase">
            Ambient motion
          </p>
          <h3 className="mt-4 text-2xl font-bold tracking-tight">Orbital glow surface</h3>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
            Two blurred orbs orbit behind the content without adding canvas or WebGL.
          </p>
        </div>
      </OrbitalGlow>
    </div>
  );
}
