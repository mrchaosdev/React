import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ShineProps = {
  children: ReactNode;
  className?: string;
  /** "hover" sweeps once on hover, "loop" runs forever. */
  mode?: "hover" | "loop";
  duration?: number;
  color?: string;
  angle?: number;
  width?: number;
};

/**
 * Diagonal light sweep across a surface. Transform-only, so it stays cheap
 * even on a grid of cards.
 */
export function Shine({
  children,
  className,
  mode = "hover",
  duration = 1.1,
  color = "color-mix(in oklab, var(--foreground) 22%, transparent)",
  angle = 115,
  width = 28,
}: ShineProps) {
  const style = {
    "--shine-duration": `${duration}s`,
    backgroundImage: `linear-gradient(${angle}deg, transparent 40%, ${color} 50%, transparent ${50 + width / 2}%)`,
    backgroundSize: "250% 100%",
  } as CSSProperties;

  return (
    <span
      className={cn(
        "group/shine relative inline-flex overflow-hidden rounded-[inherit]",
        className,
      )}
    >
      {children}
      <span
        aria-hidden
        style={style}
        className={cn(
          "pointer-events-none absolute inset-0 bg-[position:200%_0]",
          mode === "loop"
            ? "animate-[chaos-shimmer_var(--shine-duration)_linear_infinite]"
            : "transition-[background-position] duration-[var(--shine-duration)] ease-out group-hover/shine:bg-[position:-100%_0]",
        )}
      />
    </span>
  );
}
