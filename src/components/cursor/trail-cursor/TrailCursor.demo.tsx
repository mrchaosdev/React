import { TrailCursor } from "./TrailCursor";

export default function TrailCursorDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
      <TrailCursor contained />
      <p className="pointer-events-none grid h-full place-items-center font-mono text-xs text-[var(--muted)]">
        move the pointer inside this box
      </p>
    </div>
  );
}
