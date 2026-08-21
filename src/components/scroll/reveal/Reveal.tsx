import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animation } from "@/lib/animation";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RevealProps = {
  children: ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  delay?: number;
  duration?: number;
  blur?: number;
  scale?: number;
  once?: boolean;
  /** Fraction of the element that must be visible before it fires. */
  amount?: number;
};

const OFFSET = {
  up: (d: number) => ({ y: d }),
  down: (d: number) => ({ y: -d }),
  left: (d: number) => ({ x: d }),
  right: (d: number) => ({ x: -d }),
  none: () => ({}),
};

/** The workhorse enter animation. Wrap anything that should arrive on scroll. */
export function Reveal({
  children,
  className,
  direction = "up",
  distance = 24,
  delay = 0,
  duration = animation.duration.slow,
  blur = 0,
  scale = 1,
  once = true,
  amount = 0.25,
}: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) return <div className={className}>{children}</div>;

  const offset = OFFSET[direction](distance);

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        scale,
        ...offset,
        ...(blur ? { filter: `blur(${blur}px)` } : {}),
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        ...(blur ? { filter: "blur(0px)" } : {}),
      }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: animation.ease.out }}
    >
      {children}
    </motion.div>
  );
}
