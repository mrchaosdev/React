import { useRef, type RefObject } from "react";
import { motion, useScroll, useTransform, type MotionValue, type UseScrollOptions } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ScrollHighlightProps = {
  text: string;
  className?: string;
  container?: RefObject<HTMLElement | null>;
  activeColor?: string;
  mutedColor?: string;
  blur?: number;
  stagger?: number;
  offset?: UseScrollOptions["offset"];
};

function Word({
  word,
  progress,
  start,
  end,
  activeColor,
  mutedColor,
  blur,
  reduced,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  activeColor: string;
  mutedColor: string;
  blur: number;
  reduced: boolean;
}) {
  // Reach from 0 to 1: Motion runs scroll-linked opacity and filter natively, and a shorter range drifts back at its ends.
  const opacity = useTransform(progress, [0, start, end, 1], [0.22, 0.22, 1, 1]);
  const y = useTransform(progress, [start, end], [10, 0]);
  const color = useTransform(progress, [start, end], [mutedColor, activeColor]);
  const filter = useTransform(progress, [0, start, end, 1], [`blur(${blur}px)`, `blur(${blur}px)`, "blur(0px)", "blur(0px)"]);

  return (
    <motion.span
      aria-hidden
      style={reduced ? { color: activeColor } : { opacity, y, color, filter }}
      className="mr-[0.24em] inline-block will-change-[transform,filter,opacity]"
    >
      {word}
    </motion.span>
  );
}

/** Reveals a paragraph word by word as its block travels through the viewport. */
export function ScrollHighlight({
  text,
  className,
  container,
  activeColor = "#f8fafc",
  mutedColor = "#334155",
  blur = 4,
  stagger = 0.72,
  offset = ["start 0.78", "end 0.28"],
}: ScrollHighlightProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const words = text.trim().split(/\s+/);
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset,
  });

  return (
    <p ref={ref} aria-label={text} className={cn("flex flex-wrap", className)}>
      {words.map((word, index) => {
        const start = words.length <= 1 ? 0 : (index / (words.length - 1)) * stagger;
        const end = Math.min(start + (1 - stagger) + 0.08, 1);
        return (
          <Word
            key={`${word}-${index}`}
            word={word}
            progress={scrollYProgress}
            start={start}
            end={end}
            activeColor={activeColor}
            mutedColor={mutedColor}
            blur={blur}
            reduced={reduced}
          />
        );
      })}
    </p>
  );
}

export default ScrollHighlight;
