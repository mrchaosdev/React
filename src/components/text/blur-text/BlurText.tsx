import { motion, type Variants } from "motion/react";
import { cn } from "@/lib/cn";
import { animation } from "@/lib/animation";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type BlurTextProps = {
  text: string;
  className?: string;
  by?: "char" | "word";
  blur?: number;
  stagger?: number;
  duration?: number;
  direction?: "up" | "down";
  once?: boolean;
};

/** Words fade in from a blur — softer than a hard slide, great for hero copy. */
export function BlurText({
  text,
  className,
  by = "word",
  blur = 10,
  stagger = 0.05,
  duration = animation.duration.slow,
  direction = "up",
  once = true,
}: BlurTextProps) {
  const reduced = useReducedMotion();
  const pieces = by === "word" ? text.split(" ") : text.split("");
  const offset = direction === "up" ? 14 : -14;

  const variants: Variants = {
    hidden: { opacity: 0, filter: `blur(${blur}px)`, y: offset },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
      transition: { duration, ease: animation.ease.out },
    },
  };

  if (reduced) return <span className={className}>{text}</span>;

  return (
    <motion.span
      className={cn("inline-block", className)}
      aria-label={text}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount: 0.3 }}
      transition={{ staggerChildren: stagger }}
    >
      {pieces.map((value, index) => (
        <motion.span
          key={index}
          aria-hidden
          variants={variants}
          className="inline-block will-change-[filter,transform,opacity]"
        >
          {/* a lone space collapses inside an inline-block */}
          {value === " " ? "\u00a0" : value}
          {by === "word" && index < pieces.length - 1 ? " " : null}
        </motion.span>
      ))}
    </motion.span>
  );
}
