import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/cn";

export type ScrollProgressProps = {
  className?: string;
  height?: number;
  color?: string;
  /** Track a scroll container; omit to track the document. */
  target?: React.RefObject<HTMLElement | null>;
  position?: "top" | "bottom";
  variant?: "bar" | "ring";
};

/** Reading-progress bar (or ring) with a spring so it never jitters. */
export function ScrollProgress({
  className,
  height = 3,
  color = "linear-gradient(90deg, var(--primary), var(--secondary))",
  target,
  position = "top",
  variant = "bar",
}: ScrollProgressProps) {
  const { scrollYProgress } = useScroll(target ? { container: target } : {});
  const progress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (variant === "ring") {
    return (
      <div className={cn("relative size-12", className)}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--border)" strokeWidth="6" />
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength="1"
            style={{ pathLength: progress }}
          />
        </svg>
      </div>
    );
  }

  return (
    <motion.div
      aria-hidden
      className={cn(
        "left-0 z-50 w-full origin-left",
        target ? "sticky" : "fixed",
        position === "top" ? "top-0" : "bottom-0",
        className,
      )}
      style={{ scaleX: progress, height, background: color }}
    />
  );
}
