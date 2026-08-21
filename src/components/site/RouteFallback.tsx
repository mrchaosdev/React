export function RouteFallback({ label = "loading" }: { label?: string }) {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="flex flex-col items-center gap-3">
        <span className="size-6 animate-[chaos-spin_0.8s_linear_infinite] rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]" />
        <span className="font-mono text-[11px] tracking-[0.25em] text-[var(--muted)] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
