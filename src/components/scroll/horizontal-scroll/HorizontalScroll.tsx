import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type HorizontalScrollProps = {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
  height?: number;
  scrollDistance?: number;
  cardWidth?: number;
  gap?: number;
  padding?: number;
  showProgress?: boolean;
};

/** Converts a self-contained vertical scroll track into a pinned horizontal gallery. */
export function HorizontalScroll({
  children,
  className,
  trackClassName,
  height = 460,
  scrollDistance = 2.4,
  cardWidth = 380,
  gap = 20,
  padding = 28,
  showProgress = true,
}: HorizontalScrollProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const reduced = useReducedMotion();
  const items = Children.toArray(children);
  const { scrollYProgress } = useScroll({ container: rootRef });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);
  const responsiveCardWidth = `min(${cardWidth}px, calc(100cqw - ${padding * 2}px))`;

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    const measure = () => setTravel(Math.max(0, track.scrollWidth - root.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(track);
    return () => observer.disconnect();
  }, [items.length]);

  if (reduced) {
    return (
      <div
        className={cn("w-full overflow-x-auto", className)}
        style={{ height, containerType: "inline-size" }}
      >
        <div className={cn("flex h-full items-center", trackClassName)} style={{ gap, paddingInline: padding }}>
          {items.map((item, index) => <div key={index} className="shrink-0" style={{ width: responsiveCardWidth }}>{item}</div>)}
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={cn("no-scrollbar relative w-full overflow-x-hidden overflow-y-auto overscroll-contain", className)} style={{ height, containerType: "inline-size" }}>
      <div className="relative" style={{ height: height * (1 + scrollDistance) }}>
        <div className="sticky top-0 flex overflow-hidden" style={{ height }}>
          <motion.div
            ref={trackRef}
            style={{ x, gap, paddingInline: padding }}
            className={cn("flex h-full w-max items-center will-change-transform", trackClassName)}
          >
            {items.map((item, index) => <div key={index} className="shrink-0" style={{ width: responsiveCardWidth }}>{item}</div>)}
          </motion.div>
          {showProgress ? (
            <div className="pointer-events-none absolute right-6 bottom-5 left-6 h-px overflow-hidden bg-white/10">
              <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-white/65" />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default HorizontalScroll;
