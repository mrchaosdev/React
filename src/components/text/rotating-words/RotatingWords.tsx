import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import { animation } from "@/lib/animation";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RotatingWordsProps = {
  words: string[];
  className?: string;
  /** Seconds each word stays on screen. */
  interval?: number;
  direction?: "up" | "down";
  mode?: "slide" | "flip" | "blur";
};

const PRESETS = {
  slide: (offset: number) => ({
    initial: { y: offset, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: -offset, opacity: 0 },
  }),
  flip: (offset: number) => ({
    initial: { rotateX: offset > 0 ? 90 : -90, opacity: 0 },
    animate: { rotateX: 0, opacity: 1 },
    exit: { rotateX: offset > 0 ? -90 : 90, opacity: 0 },
  }),
  blur: () => ({
    initial: { filter: "blur(8px)", opacity: 0, scale: 0.96 },
    animate: { filter: "blur(0px)", opacity: 1, scale: 1 },
    exit: { filter: "blur(8px)", opacity: 0, scale: 1.04 },
  }),
};

/** Swaps a word in place on a timer. The box keeps its inline width. */
export function RotatingWords({
  words,
  className,
  interval = 2.2,
  direction = "up",
  mode = "slide",
}: RotatingWordsProps) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || words.length < 2) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % words.length),
      interval * 1000,
    );
    return () => clearInterval(id);
  }, [words.length, interval, reduced]);

  const offset = direction === "up" ? 24 : -24;
  const preset = PRESETS[mode](offset);
  const word = words[index] ?? "";

  if (reduced) return <span className={className}>{words[0]}</span>;

  return (
    <span
      className={cn(
        "relative inline-grid overflow-hidden align-bottom [perspective:600px]",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className="col-start-1 row-start-1 inline-block whitespace-nowrap"
          initial={preset.initial}
          animate={preset.animate}
          exit={preset.exit}
          transition={animation.spring.snappy}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
