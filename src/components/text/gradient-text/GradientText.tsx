import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type GradientTextProps = {
  children: ReactNode;
  className?: string;
  colors?: string[];
  /** Seconds for one full pan. Set animate={false} for a static gradient. */
  speed?: number;
  animate?: boolean;
  angle?: number;
};

/**
 * Background-clip gradient text. Pure CSS — no JS, no layout thrash.
 * Animating background-position only moves pixels on the compositor.
 */
export function GradientText({
  children,
  className,
  colors = ["var(--primary)", "var(--secondary)", "var(--accent)"],
  speed = 6,
  animate = true,
  angle = 110,
}: GradientTextProps) {
  const stops = [...colors, colors[0]].join(", ");

  const style: CSSProperties = {
    backgroundImage: `linear-gradient(${angle}deg, ${stops})`,
    backgroundSize: animate ? "300% 100%" : "100% 100%",
    animation: animate
      ? `chaos-gradient-pan ${speed}s ease-in-out infinite`
      : undefined,
  };

  return (
    <span
      className={cn(
        "bg-clip-text text-transparent [-webkit-background-clip:text]",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}
