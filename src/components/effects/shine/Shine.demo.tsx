import { Shine } from "./Shine";

export default function ShineDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Shine className="rounded-[var(--radius-md)]">
        <div className="grid h-28 w-52 place-items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] text-xs text-[var(--muted)]">
          hover to sweep
        </div>
      </Shine>
      <Shine
        mode="loop"
        duration={2.4}
        color="color-mix(in oklab, var(--primary) 55%, transparent)"
        className="rounded-[var(--radius-md)]"
      >
        <div className="grid h-28 w-52 place-items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] text-xs text-[var(--muted)]">
          looping shine
        </div>
      </Shine>
    </div>
  );
}
