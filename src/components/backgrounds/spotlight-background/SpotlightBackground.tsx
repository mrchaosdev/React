import { cn } from "@/lib/cn";

export type SpotlightBackgroundProps = {
  className?: string;
  color?: string;
  /** Where the cone originates, in % of the box. */
  x?: number;
  y?: number;
  size?: number;
  intensity?: number;
  /** Slowly sweep the cone back and forth. */
  animate?: boolean;
  speed?: number;
};

/**
 * The wide conic beam behind a hero. A skewed, blurred ellipse — the same
 * shape every SaaS landing page uses, done with one element.
 */
export function SpotlightBackground({
  className,
  color = "var(--primary)",
  x = 50,
  y = -10,
  size = 90,
  intensity = 0.28,
  animate = true,
  speed = 12,
}: SpotlightBackgroundProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div
        className={cn(
          "absolute left-1/2 h-[140%] w-[120%] -translate-x-1/2 blur-[90px]",
          animate &&
            "animate-[chaos-spotlight-sweep_var(--sweep-speed)_ease-in-out_infinite_alternate]",
        )}
        style={{
          top: `${y}%`,
          opacity: intensity,
          ["--sweep-speed" as string]: `${speed}s`,
          background: `radial-gradient(${size}% 55% at ${x}% 0%, ${color}, transparent 70%)`,
        }}
      />
    </div>
  );
}
