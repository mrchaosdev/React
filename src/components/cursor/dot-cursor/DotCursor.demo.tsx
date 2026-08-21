import { DotCursor } from "./DotCursor";

export default function DotCursorDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
      <DotCursor contained />
      <div className="grid h-full place-items-center gap-3 p-6 text-center">
        <p className="font-mono text-xs text-[var(--muted)]">
          move the pointer inside this box
        </p>
        <button className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs">
          hover me — the ring grows
        </button>
      </div>
    </div>
  );
}
