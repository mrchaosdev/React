import { Fragment, useMemo } from "react";
import { motion, type Variants } from "motion/react";
import { cn } from "@/lib/cn";
import { animation } from "@/lib/animation";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type SplitTextProps = {
  text: string;
  /** Splitting granularity. Lines split on "\n". */
  by?: "char" | "word" | "line";
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  y?: number;
  once?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
};

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const piece = (y: number, duration: number): Variants => ({
  hidden: { opacity: 0, y, rotateX: -35 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration, ease: animation.ease.out },
  },
});

/**
 * Staggered per-character / word / line reveal.
 * The full string is rendered once for screen readers; the split pieces are
 * hidden from them so they are not read letter by letter.
 */
export function SplitText({
  text,
  by = "char",
  className,
  delay = 0,
  stagger = 0.03,
  duration = animation.duration.slow,
  y = 24,
  once = true,
  as = "span",
}: SplitTextProps) {
  const reduced = useReducedMotion();
  const MotionTag = motion[as];

  // line -> words -> animated pieces. Characters stay grouped by word so a
  // headline never wraps in the middle of one.
  const lines = useMemo(
    () =>
      text.split("\n").map((row) => {
        if (by === "line") return [[row]];
        return row.split(" ").map((word) => (by === "word" ? [word] : [...word]));
      }),
    [text, by],
  );

  if (reduced) {
    return (
      <MotionTag className={className} aria-label={text}>
        {text}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={cn("inline-block [perspective:800px]", className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.3 }}
      variants={container(stagger, delay)}
    >
      <span className="sr-only">{text}</span>
      {lines.map((words, lineIndex) => (
        <span key={lineIndex} aria-hidden className="block">
          {words.map((pieces, wordIndex) => (
            <Fragment key={wordIndex}>
              {wordIndex > 0 ? " " : null}
              <span className="inline-block whitespace-nowrap">
                {pieces.map((value, index) => (
                  <motion.span
                    key={index}
                    data-split-piece
                    className="inline-block will-change-transform"
                    variants={piece(y, duration)}
                  >
                    {value}
                  </motion.span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </MotionTag>
  );
}
