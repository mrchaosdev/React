import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type DotGridProps = {
  className?: string;
  size?: number;
  dotSize?: number;
  color?: string;
  fade?: boolean;
  /** Follows the pointer with a soft reveal mask instead of a static fade. */
  spotlight?: boolean;
};

/** Radial-gradient dot field. Optionally revealed only around the cursor. */
export function DotGrid({
  className,
  size = 22,
  dotSize = 1.2,
  color = "color-mix(in oklab, var(--foreground) 22%, transparent)",
  fade = true,
  spotlight = false,
}: DotGridProps) {
  const style: CSSProperties = {
    backgroundImage: `radial-gradient(${color} ${dotSize}px, transparent ${dotSize}px)`,
    backgroundSize: `${size}px ${size}px`,
    maskImage: spotlight
      ? "radial-gradient(220px circle at var(--dot-x, 50%) var(--dot-y, 50%), #000 0%, transparent 100%)"
      : fade
        ? "radial-gradient(ellipse 75% 70% at 50% 45%, #000 35%, transparent 100%)"
        : undefined,
  };

  const onMove = spotlight
    ? (event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--dot-x",
          `${event.clientX - rect.left}px`,
        );
        event.currentTarget.style.setProperty(
          "--dot-y",
          `${event.clientY - rect.top}px`,
        );
      }
    : undefined;

  return (
    <div
      aria-hidden
      onPointerMove={onMove}
      className={cn(
        "absolute inset-0",
        spotlight ? "pointer-events-auto" : "pointer-events-none",
        className,
      )}
      style={style}
    />
  );
}
