import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ShimmerTextProps = {
  children: ReactNode;
  className?: string;
  /** Seconds per sweep. */
  speed?: number;
  color?: string;
  shineColor?: string;
  spread?: number;
};

/**
 * A light sweep travelling across muted text. One background-position
 * animation, nothing else.
 */
export function ShimmerText({
  children,
  className,
  speed = 2.6,
  color = "var(--muted)",
  shineColor = "var(--foreground)",
  spread = 30,
}: ShimmerTextProps) {
  const style: CSSProperties = {
    backgroundImage: `linear-gradient(100deg, ${color} 0%, ${color} ${50 - spread / 2}%, ${shineColor} 50%, ${color} ${50 + spread / 2}%, ${color} 100%)`,
    backgroundSize: "200% 100%",
    animation: `chaos-shimmer ${speed}s linear infinite`,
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
