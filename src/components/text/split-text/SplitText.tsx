import { useMemo } from "react";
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
 * The full string stays in the a11y tree via aria-label; the split pieces
 * are hidden from screen readers so they are not read letter by letter.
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

  const lines = useMemo(() => {
    const rows = text.split("\n");
    return rows.map((row) => {
      if (by === "line") return [row];
      if (by === "word") return row.split(" ");
      return row.split("");
    });
  }, [text, by]);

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
      aria-label={text}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.3 }}
      variants={container(stagger, delay)}
    >
      {lines.map((pieces, lineIndex) => (
        <span key={lineIndex} className="block">
          {pieces.map((value, index) => (
            <motion.span
              key={`${lineIndex}-${index}`}
              aria-hidden
              className="inline-block will-change-transform"
              variants={piece(y, duration)}
            >
              {value === " " ? " " : value}
              {by === "word" && index < pieces.length - 1 ? " " : null}
            </motion.span>
          ))}
        </span>
      ))}
    </MotionTag>
  );
}
