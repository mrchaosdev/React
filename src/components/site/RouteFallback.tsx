export function RouteFallback({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center">
      <div className="flex flex-col items-center gap-3">
        <span
          aria-hidden
          className="size-6 animate-[chaos-spin_0.8s_linear_infinite] rounded-full border-2 border-[var(--border)] border-t-[var(--primary)]"
        />
        <span className="text-xs text-[var(--muted)] capitalize">{label}…</span>
      </div>
    </div>
  );
}
