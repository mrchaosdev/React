import { NeonRings } from "./NeonRings";

export default function NeonRingsDemo() {
  return (
    <NeonRings className="grid min-h-64 w-full max-w-xl place-items-center rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.22em] text-[var(--primary)] uppercase">Special effect</p>
        <h3 className="mt-4 text-3xl font-black tracking-[-0.05em]">Neon Rings</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted)]">Pulsing concentric neon rings for badges, avatars and hero ornaments.</p>
      </div>
    </NeonRings>
  );
}
