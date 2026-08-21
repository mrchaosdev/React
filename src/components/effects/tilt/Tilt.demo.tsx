import { Tilt } from "./Tilt";

export default function TiltDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <Tilt className="rounded-[var(--radius-md)]">
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-8 text-center">
          <p className="text-sm font-semibold">Tilt + glare</p>
          <p className="mt-2 text-xs text-[var(--muted)]">max = 12 degrees</p>
        </div>
      </Tilt>
      <Tilt max={22} glare={false} className="rounded-[var(--radius-md)]">
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-8 text-center">
          <p className="text-sm font-semibold">Steeper, no glare</p>
          <p className="mt-2 text-xs text-[var(--muted)]">max = 22 degrees</p>
        </div>
      </Tilt>
    </div>
  );
}
