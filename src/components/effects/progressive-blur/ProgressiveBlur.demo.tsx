import { ProgressiveBlur } from "./ProgressiveBlur";

export default function ProgressiveBlurDemo() {
  return (
    <div className="relative h-64 w-full max-w-lg overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
      <div className="grid h-full grid-cols-6 gap-1 p-1">
        {Array.from({ length: 36 }).map((_, i) => (
          <div
            key={i}
            className="rounded-sm"
            style={{
              background: `linear-gradient(${i * 10}deg, var(--primary), var(--secondary))`,
              opacity: 0.35 + (i % 6) * 0.1,
            }}
          />
        ))}
      </div>
      <ProgressiveBlur side="bottom" height={140} />
      <p className="absolute right-0 bottom-4 left-0 z-20 text-center text-xs text-[var(--muted)]">
        content fades into blur, not into a flat colour
      </p>
    </div>
  );
}
