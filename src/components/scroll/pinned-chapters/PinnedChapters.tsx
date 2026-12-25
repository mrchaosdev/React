import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type Chapter = { title: string; content: ReactNode };

export type PinnedChaptersProps = {
  chapters: Chapter[];
  /** Scroll length spent on each chapter change, in stage heights. */
  distance?: number;
  /** Stage height in px. Defaults to the small viewport height. */
  height?: number;
  /** Scroll container to track. Omit to track the page. */
  container?: RefObject<HTMLElement | null>;
  /** Drive the track by hand (0–1) instead of by scroll. */
  progress?: number;
  className?: string;
};

/**
 * Vertical scroll turns into horizontal chapters. The rail underneath shows
 * progress and each title is a button that scrolls to its chapter.
 */
export function PinnedChapters({
  chapters,
  distance = 1,
  height,
  container,
  progress,
  className,
}: PinnedChaptersProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const count = chapters.length;
  const [active, setActive] = useState(() => Math.round((progress ?? 0) * (count - 1)));
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start start", "end end"] });
  const manual = useMotionValue(progress ?? 0);
  useEffect(() => {
    if (progress !== undefined) manual.set(progress);
  }, [progress, manual]);
  const source = progress === undefined ? scrollYProgress : manual;
  const x = useTransform(source, (p) => `${(-p * (count - 1) * 100) / count}%`);
  useMotionValueEvent(source, "change", (p) => setActive(Math.round(p * (count - 1))));

  const stage = height ? `${height}px` : "100svh";

  const goTo = (index: number) => {
    const node = ref.current;
    if (!node || count < 2) return;
    const scroller = container?.current;
    const view = scroller ? scroller.clientHeight : window.innerHeight;
    const top = scroller
      ? node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      : node.getBoundingClientRect().top + window.scrollY;
    (scroller ?? window).scrollTo({
      top: top + (index / (count - 1)) * (node.offsetHeight - view),
      behavior: "smooth",
    });
  };

  if (reduced) {
    return (
      <div className={cn("grid gap-6", className)}>
        {chapters.map((chapter) => (
          <section key={chapter.title} aria-label={chapter.title}>{chapter.content}</section>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("relative", className)}
      style={{ height: progress === undefined ? `calc(${stage} * ${1 + distance * (count - 1)})` : stage }}
    >
      <div className="sticky top-0 flex flex-col overflow-hidden" style={{ height: stage }}>
        <motion.div className="flex min-h-0 flex-1" style={{ x, width: `${count * 100}%` }}>
          {chapters.map((chapter, index) => (
            <section
              key={chapter.title}
              aria-label={chapter.title}
              inert={index !== active}
              className="h-full min-w-0 overflow-hidden"
              style={{ width: `${100 / count}%` }}
            >
              {chapter.content}
            </section>
          ))}
        </motion.div>
        <nav aria-label="Chapters" className="relative flex border-t border-[var(--border)] bg-[var(--background)]">
          <motion.span
            aria-hidden
            className="absolute inset-x-0 -top-px h-0.5 origin-left bg-[var(--primary)]"
            style={{ scaleX: source }}
          />
          {chapters.map((chapter, index) => (
            <button
              key={chapter.title}
              type="button"
              onClick={() => goTo(index)}
              aria-current={index === active ? "step" : undefined}
              className={cn(
                "min-w-0 flex-1 truncate px-3 py-3 text-left text-xs transition-colors duration-[var(--dur-base)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--foreground)] sm:px-5 sm:text-sm",
                index === active ? "text-[var(--foreground)]" : "text-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              {chapter.title}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default PinnedChapters;
