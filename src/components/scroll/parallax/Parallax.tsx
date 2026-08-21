import { useRef, type ReactNode, type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Positive drifts slower than the page, negative moves against it. */
  speed?: number;
  axis?: "y" | "x";
  /** Also scale slightly as it travels. */
  zoom?: number;
  /**
   * Scroll container to track. Omit to track the page — pass a ref when the
   * element lives inside its own `overflow: auto` box (a preview panel, a
   * modal, a custom scroll area).
   */
  container?: RefObject<HTMLElement | null>;
};

/**
 * Scroll parallax on a transform only. Reads a MotionValue, so scrolling
 * never re-renders React.
 */
export function Parallax({
  children,
  className,
  speed = 0.25,
  axis = "y",
  zoom = 0,
  container,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ["start end", "end start"],
  });

  const travel = 120 * speed;
  const shift = useTransform(scrollYProgress, [0, 1], [travel, -travel]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1 + zoom, 1]);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div
        style={{
          [axis]: shift,
          ...(zoom ? { scale } : {}),
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
