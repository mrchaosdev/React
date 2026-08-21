import { Reveal } from "./Reveal";

export default function RevealDemo() {
  return (
    <div className="max-h-[70vh] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-6">
      <p className="pb-[35vh] text-center font-mono text-xs text-[var(--muted)]">
        scroll down
      </p>
      <div className="grid gap-4 pb-[40vh] sm:grid-cols-2">
        {(["up", "left", "right", "down"] as const).map((direction, i) => (
          <Reveal key={direction} direction={direction} delay={i * 0.05} blur={6}>
            <div className="grid h-28 place-items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] font-mono text-xs text-[var(--muted)]">
              {direction}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
