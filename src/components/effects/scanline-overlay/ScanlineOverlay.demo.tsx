import { ScanlineOverlay } from "./ScanlineOverlay";

export default function ScanlineOverlayDemo() {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
      <ScanlineOverlay>
        <div className="p-8">
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--primary)] uppercase">
            Terminal surface
          </p>
          <h3 className="mt-4 text-2xl font-bold tracking-tight">System online</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            A CRT-style line texture and sweep for terminal cards, hero panels and lab previews.
          </p>
        </div>
      </ScanlineOverlay>
    </div>
  );
}
