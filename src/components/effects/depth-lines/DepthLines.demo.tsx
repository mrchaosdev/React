import { DepthLines } from "./DepthLines";

export default function DepthLinesDemo() {
  return (
    <DepthLines className="grid min-h-64 w-full max-w-xl place-items-center rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.22em] text-[var(--primary)] uppercase">Special effect</p>
        <h3 className="mt-4 text-3xl font-black tracking-[-0.05em]">Depth Lines</h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted)]">Layered parallax line field for technical panels.</p>
      </div>
    </DepthLines>
  );
}
