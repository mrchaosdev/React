import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type GridBackgroundProps = {
  className?: string;
  /** Cell size in px. */
  size?: number;
  color?: string;
  lineWidth?: number;
  /** Fade the grid out toward the edges. */
  fade?: boolean;
  /** Animate the grid drifting one cell. */
  animate?: boolean;
  speed?: number;
  variant?: "lines" | "cross";
};

/** Two repeating linear gradients. The cheapest background in the library. */
export function GridBackground({
  className,
  size = 40,
  color = "var(--border)",
  lineWidth = 1,
  fade = true,
  animate = false,
  speed = 12,
  variant = "lines",
}: GridBackgroundProps) {
  const line = `${color} ${lineWidth}px, transparent ${lineWidth}px`;

  const style: CSSProperties = {
    backgroundImage:
      variant === "cross"
        ? `linear-gradient(90deg, ${line}), linear-gradient(${line})`
        : `linear-gradient(90deg, ${line}), linear-gradient(180deg, ${line})`,
    backgroundSize: `${size}px ${size}px`,
    ["--grid-size" as string]: `${size}px`,
    animation: animate
      ? `chaos-grid-pan ${speed}s linear infinite`
      : undefined,
    maskImage: fade
      ? "radial-gradient(ellipse 80% 70% at 50% 45%, #000 40%, transparent 100%)"
      : undefined,
  };

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
      style={style}
    />
  );
}
