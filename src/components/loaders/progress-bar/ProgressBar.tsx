import { cn } from "@/lib/cn";

export type ProgressBarProps = {
  className?: string;
  /** 0–100. Ignored when `indeterminate` is set. */
  value?: number;
  indeterminate?: boolean;
  height?: number;
  color?: string;
  trackColor?: string;
  /** Seconds per sweep, indeterminate mode only. */
  speed?: number;
};

/**
 * Determinate progress smooths its width with a CSS transition; indeterminate
 * mode runs a sliding band on a loop — the two never run at once.
 */
export function ProgressBar({
  className,
  value = 0,
  indeterminate = false,
  height = 6,
  color = "linear-gradient(90deg, var(--primary), var(--secondary))",
  trackColor = "var(--surface-3)",
  speed = 1.4,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full overflow-hidden rounded-full", className)}
      style={{ height, background: trackColor }}
    >
      {indeterminate ? (
        <span
          className="block h-full w-1/3 rounded-full animate-[chaos-progress-sweep_var(--sweep-speed)_ease-in-out_infinite]"
          style={{ background: color, ["--sweep-speed" as string]: `${speed}s` }}
        />
      ) : (
        <span
          className="block h-full rounded-full transition-[width] duration-500 ease-out"
          style={{ width: `${clamped}%`, background: color }}
        />
      )}
    </div>
  );
}
