import { useMemo, useRef, type RefObject } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ScrollRevealTextProps = {
  text: string;
  className?: string;
  wordClassName?: string;
  /** Opacity of a word before the scroll reaches it. */
  baseOpacity?: number;
  blur?: number;
  /** Scroll window the reveal is mapped onto. */
  offset?: [string, string];
  /**
   * Scroll container to track. Omit to track the page — pass a ref when the
   * paragraph lives inside its own `overflow: auto` box.
   */
  container?: RefObject<HTMLElement | null>;
};

function Word({
  children,
  progress,
  range,
  baseOpacity,
  blur,
  className,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  baseOpacity: number;
  blur: number;
  className?: string;
}) {
  // Reach from 0 to 1: Motion runs scroll-linked opacity and filter natively, and a shorter range drifts back at its ends.
  const reach = [0, ...range, 1];
  const opacity = useTransform(progress, reach, [baseOpacity, baseOpacity, 1, 1]);
  const filter = useTransform(
    progress,
    reach,
    [`blur(${blur}px)`, `blur(${blur}px)`, "blur(0px)", "blur(0px)"],
  );

  return (
    <motion.span
      style={{ opacity, filter }}
      className={cn("mr-[0.25em] inline-block", className)}
    >
      {children}
    </motion.span>
  );
}

/**
 * Paragraph that lights up word by word as the block scrolls through the
 * viewport. Each word only reads a MotionValue — no re-render per frame.
 */
export function ScrollRevealText({
  text,
  className,
  wordClassName,
  baseOpacity = 0.15,
  blur = 4,
  offset = ["start 0.85", "end 0.4"],
  container,
}: ScrollRevealTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: offset as never,
  });

  const words = useMemo(() => text.split(" "), [text]);

  if (reduced) {
    return <p className={className}>{text}</p>;
  }

  return (
    <p ref={ref} className={cn("flex flex-wrap", className)}>
      {words.map((word, index) => {
        const start = index / words.length;
        const end = (index + 1.5) / words.length;
        return (
          <Word
            key={`${word}-${index}`}
            progress={scrollYProgress}
            range={[start, Math.min(end, 1)]}
            baseOpacity={baseOpacity}
            blur={blur}
            className={wordClassName}
          >
            {word}
          </Word>
        );
      })}
    </p>
  );
}
