import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RippleProps = {
  children: ReactNode;
  className?: string;
  color?: string;
  duration?: number;
  /** `fill` is one soft disc, `rings` is three thin circles, like a stone in water. */
  variant?: "fill" | "rings";
  /** Drop one by itself every so many ms, at a random place. 0 waits for a press. */
  auto?: number;
  disabled?: boolean;
};

type Drop = { id: number; x: number; y: number; size: number };

/** Three rings with clear water between them. */
const rings = (color: string) =>
  `radial-gradient(closest-side, transparent 48%, ${color} 50% 51%, transparent 53% 70%, ${color} 72.5% 73.5%, transparent 76% 94%, ${color} 97% 98%, transparent)`;

/**
 * Material-style click ripple. Each drop removes itself when its animation
 * ends, so the DOM never accumulates dead spans.
 */
export function Ripple({
  children,
  className,
  color = "color-mix(in oklab, var(--foreground) 30%, transparent)",
  duration = 600,
  variant = "fill",
  auto = 0,
  disabled = false,
}: RippleProps) {
  const [drops, setDrops] = useState<Drop[]>([]);
  const box = useRef<HTMLSpanElement>(null);
  const id = useRef(0);
  const reduced = useReducedMotion();

  const off = disabled || reduced;

  /** `at` gives the spot inside the box, in px. */
  const drop = useCallback((at: (rect: DOMRect) => [number, number]) => {
    const rect = box.current!.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * (variant === "rings" ? 0.9 : 2);
    const [x, y] = at(rect);
    const next = { id: id.current++, x: x - size / 2, y: y - size / 2, size };
    setDrops((prev) => [...prev, next]);
  }, [variant]);

  const onPointerDown = (event: React.PointerEvent) => {
    if (!off) drop((rect) => [event.clientX - rect.left, event.clientY - rect.top]);
  };

  useEffect(() => {
    if (off || !auto) return;
    const timer = window.setInterval(() => {
      // a hidden tab never ends its animations, so drops would pile up there
      if (!document.hidden) drop((rect) => [rect.width * (0.15 + Math.random() * 0.7), rect.height * (0.15 + Math.random() * 0.7)]);
    }, auto);
    return () => window.clearInterval(timer);
  }, [auto, drop, off]);

  const remove = useCallback(
    (dropId: number) => setDrops((prev) => prev.filter((d) => d.id !== dropId)),
    [],
  );

  return (
    <span
      ref={box}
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
            background: variant === "rings" ? rings(color) : color,
            animation: `chaos-ripple ${duration}ms ease-out forwards`,
          }}
        />
      ))}
    </span>
  );
}
