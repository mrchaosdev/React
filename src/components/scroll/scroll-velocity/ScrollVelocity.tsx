import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ScrollVelocityProps = {
  children: ReactNode;
  className?: string;
  /** Base px per second while the page is still. */
  baseSpeed?: number;
  /** How hard scroll velocity pushes the track. */
  boost?: number;
  direction?: 1 | -1;
};

/**
 * Marquee whose speed and direction react to scroll velocity — scroll down
 * and it runs forward, scroll up and it flips.
 */
export function ScrollVelocity({
  children,
  className,
  baseSpeed = 40,
  boost = 4,
  direction = 1,
}: ScrollVelocityProps) {
  const baseX = useMotionValue(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(0);
  const dirRef = useRef<1 | -1>(1);
  const reduced = useReducedMotion();

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smooth = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1200, 0, 1200], [-boost, 1, boost], {
    clamp: false,
  });

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const measure = () => {
      widthRef.current = node.scrollWidth / 2;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduced || document.hidden) return;
    const width = widthRef.current;
    if (!width) return;

    const velocity = factor.get();
    if (velocity < 0) dirRef.current = -1;
    else if (velocity > 0) dirRef.current = 1;

    let next =
      baseX.get() +
      dirRef.current *
        direction *
        baseSpeed *
        (delta / 1000) *
        Math.abs(velocity);

    // wrap at the half width so the value never grows unbounded
    if (next <= -width) next += width;
    if (next > 0) next -= width;

    baseX.set(next);
  });

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      <motion.div
        ref={trackRef}
        style={{ x: baseX }}
        className="flex w-max gap-8 will-change-transform"
      >
        <div className="flex shrink-0 gap-8">{children}</div>
        <div aria-hidden className="flex shrink-0 gap-8">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
