import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ClipRevealProps = {
  /** The layer visible before any scrolling. */
  before: ReactNode;
  /** The layer the clip opens onto it. */
  after: ReactNode;
  shape?: "wipe" | "circle" | "blinds";
  /** Extra scroll length, in multiples of the stage height. */
  distance?: number;
  /** Stage height in px. Defaults to the small viewport height. */
  height?: number;
  /** Scroll container to track. Omit to track the page. */
  container?: RefObject<HTMLElement | null>;
  /** Drive the reveal by hand (0–1) instead of by scroll. */
  progress?: number;
  className?: string;
};

/** A pinned stage where a second layer is uncovered in step with the scrollbar. */
export function ClipReveal({
  before,
  after,
  shape = "wipe",
  distance = 1.4,
  height,
  container,
  progress,
  className,
}: ClipRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start start", "end end"] });
  const manual = useMotionValue(progress ?? 0);
  useEffect(() => {
    if (progress !== undefined) manual.set(progress);
  }, [progress, manual]);
  const source = progress === undefined ? scrollYProgress : manual;

  // hold both ends for a moment so each layer can be read on its own
  const open = useTransform(source, [0.1, 0.9], [0, 1], { clamp: true });
  const clipPath = useTransform(open, (p) => {
    if (shape === "circle") return `circle(${p * 75}% at 50% 50%)`;
    if (shape === "wipe") return `inset(0 0 0 ${(1 - p) * 100}%)`;
    return "none";
  });
  const mask = useTransform(open, (p) =>
    shape === "blinds"
      ? `repeating-linear-gradient(90deg, black 0 ${p * 12.5}%, transparent ${p * 12.5}% 12.5%)`
      : "none",
  );

  const stage = height ? `${height}px` : "100svh";

  if (reduced) {
    return (
      <div className={cn("grid", className)}>
        <div className="relative overflow-hidden" style={{ height: stage }}>{before}</div>
        <div className="relative overflow-hidden" style={{ height: stage }}>{after}</div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("relative", className)}
      style={{ height: progress === undefined ? `calc(${stage} * ${1 + distance})` : stage }}
    >
      <div className="sticky top-0 overflow-hidden" style={{ height: stage }}>
        <div className="absolute inset-0">{before}</div>
        <motion.div className="absolute inset-0" style={{ clipPath, maskImage: mask, WebkitMaskImage: mask }}>
          {after}
        </motion.div>
      </div>
    </div>
  );
}

export default ClipReveal;
