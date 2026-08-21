import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RippleProps = {
  children: ReactNode;
  className?: string;
  color?: string;
  duration?: number;
  disabled?: boolean;
};

type Drop = { id: number; x: number; y: number; size: number };

/**
 * Material-style click ripple. Each drop removes itself when its animation
 * ends, so the DOM never accumulates dead spans.
 */
export function Ripple({
  children,
  className,
  color = "color-mix(in oklab, var(--foreground) 30%, transparent)",
  duration = 600,
  disabled = false,
}: RippleProps) {
  const [drops, setDrops] = useState<Drop[]>([]);
  const id = useRef(0);
  const reduced = useReducedMotion();

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLSpanElement>) => {
      if (disabled || reduced) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      setDrops((prev) => [
        ...prev,
        {
          id: id.current++,
          x: event.clientX - rect.left - size / 2,
          y: event.clientY - rect.top - size / 2,
          size,
        },
      ]);
    },
    [disabled, reduced],
  );

  const remove = useCallback(
    (dropId: number) => setDrops((prev) => prev.filter((d) => d.id !== dropId)),
    [],
  );

  return (
    <span
      onPointerDown={onPointerDown}
      className={cn("relative inline-flex overflow-hidden rounded-[inherit]", className)}
    >
      {children}
      {drops.map((drop) => (
        <span
          key={drop.id}
          aria-hidden
          onAnimationEnd={() => remove(drop.id)}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: drop.x,
            top: drop.y,
            width: drop.size,
            height: drop.size,
            background: color,
            animation: `chaos-ripple ${duration}ms ease-out forwards`,
          }}
        />
      ))}
    </span>
  );
}
