import { cn } from "@/lib/cn";

export type SkeletonProps = {
  className?: string;
  /** Shimmer sweep, soft pulse, or nothing. */
  variant?: "shimmer" | "pulse" | "static";
  rounded?: "sm" | "md" | "lg" | "full";
  speed?: number;
};

const RADIUS = {
  sm: "rounded-[var(--radius-sm)]",
  md: "rounded-[var(--radius-md)]",
  lg: "rounded-[var(--radius-lg)]",
  full: "rounded-full",
} as const;

/** Loading placeholder. Give it a size with className. */
export function Skeleton({
  className,
  variant = "shimmer",
  rounded = "sm",
  speed = 1.6,
}: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "bg-[var(--surface-2)]",
        RADIUS[rounded],
        variant === "pulse" && "animate-pulse",
        variant === "shimmer" &&
          "relative overflow-hidden bg-[linear-gradient(90deg,var(--surface-2)_0%,var(--surface-3)_50%,var(--surface-2)_100%)] bg-[length:200%_100%] animate-[chaos-shimmer_var(--skeleton-speed)_linear_infinite]",
        className,
      )}
      style={{ ["--skeleton-speed" as string]: `${speed}s` }}
    />
  );
}
