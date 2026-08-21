import { useCallback, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** How far the element is pulled, as a fraction of pointer offset. */
  strength?: number;
  /** Extra hit area around the element, in px. */
  padding?: number;
  stiffness?: number;
  damping?: number;
  disabled?: boolean;
};

/**
 * Pulls its child toward the pointer with a spring.
 * Disabled automatically on touch and under reduced motion.
 */
export function Magnetic({
  children,
  className,
  strength = 0.35,
  padding = 24,
  stiffness = 220,
  damping = 18,
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const off = disabled || touch || reduced;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness, damping });
  const springY = useSpring(y, { stiffness, damping });

  const onMove = useCallback(
    (event: React.PointerEvent) => {
      const node = ref.current;
      if (!node || off) return;
      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      x.set((event.clientX - cx) * strength);
      y.set((event.clientY - cy) * strength);
    },
    [off, strength, x, y],
  );

  const reset = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  if (off) return <div className={className}>{children}</div>;

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn("relative inline-flex", className)}
      style={{ margin: -padding, padding }}
    >
      <motion.div style={{ x: springX, y: springY }} className="inline-flex">
        {children}
      </motion.div>
    </div>
  );
}
