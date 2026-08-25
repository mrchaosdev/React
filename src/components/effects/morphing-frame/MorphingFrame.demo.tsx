import { MorphingFrame } from "./MorphingFrame";

export default function MorphingFrameDemo() {
  return (
    <MorphingFrame className="grid min-h-64 w-full max-w-xl place-items-center rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.22em] text-[var(--primary)] uppercase">Special effect</p>
        <h3 className="mt-4 text-3xl font-black tracking-[-0.05em]">Morphing Frame</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted)]">Soft animated blob frame wrapper for images and profile cards.</p>
      </div>
    </MorphingFrame>
  );
}
