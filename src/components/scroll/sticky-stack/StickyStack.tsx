import { useRef, type ReactNode, type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type StickyStackProps = {
  children: ReactNode[];
  className?: string;
  /** Distance from the top each card pins at, in px. */
  top?: number;
  /** Extra offset per card so the stack fans out. */
  offset?: number;
  /** How far the card behind shrinks as the next one covers it. */
  scaleStep?: number;
  /**
   * Scroll container to track. Omit to track the page — pass a ref when the
   * stack lives inside its own `overflow: auto` box. `position: sticky`
   * already respects a nested scroll ancestor on its own; this only affects
   * the shrink animation.
   */
  container?: RefObject<HTMLElement | null>;
};

function Item({
  children,
  index,
  total,
  top,
  offset,
  scaleStep,
  reduced,
  container,
}: {
  children: ReactNode;
  index: number;
  total: number;
  top: number;
  offset: number;
  scaleStep: number;
  reduced: boolean;
  container?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ["start start", "end start"],
  });

  const remaining = total - index - 1;
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, 1 - scaleStep * Math.min(remaining, 3)],
  );

  return (
    <div
      ref={ref}
      className="sticky"
      style={{ top: top + index * offset, zIndex: index + 1 }}
    >
      <motion.div
        style={reduced ? undefined : { scale }}
        className="origin-top will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cards that pin one after another and shrink as the next slides over them.
 * Each card owns its own scroll range, so adding a card costs nothing.
 */
export function StickyStack({
  children,
  className,
  top = 96,
  offset = 12,
  scaleStep = 0.04,
  container,
}: StickyStackProps) {
  const reduced = useReducedMotion();
  const items = Array.isArray(children) ? children : [children];

  return (
    <div className={cn("relative", className)}>
      {items.map((child, index) => (
        <Item
          key={index}
          index={index}
          total={items.length}
          top={top}
          offset={offset}
          scaleStep={scaleStep}
          reduced={reduced}
          container={container}
        >
          {child}
        </Item>
      ))}
    </div>
  );
}
