import { Children, useEffect, useRef, type ReactNode } from "react";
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
  /** Gap between items, in px. */
  gap?: number;
};

/**
 * Marquee whose speed and direction react to scroll velocity — scroll down
 * and it runs forward, scroll up and it flips.
 *
 * The track is duplicated once and wraps at `scrollWidth / 2`. Spacing is a
 * trailing margin on every item rather than flex `gap` — flex `gap` only
 * sits *between* elements, so the wrap threshold would land half a gap
 * short of the real seam and the track would jump at every wrap. A
 * trailing margin folds the spacing into each copy's own measured width,
 * so half of `scrollWidth` is exactly where the second copy starts.
 *
 * Every item wrapper is itself `flex`, not a plain block, for the same
 * reason as Marquee: a padded inline child (a `<span>` with `py-*`, say)
 * doesn't get its padding counted in the height a block ancestor measures,
 * so `overflow-hidden` would clip it top and bottom. A flex wrapper
 * blockifies whatever it's given, so the full padded box is what gets
 * measured.
 */
export function ScrollVelocity({
  children,
  className,
  baseSpeed = 40,
  boost = 4,
  direction = 1,
  gap = 32,
}: ScrollVelocityProps) {
  const baseX = useMotionValue(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(0);
  const dirRef = useRef<1 | -1>(1);
  const reduced = useReducedMotion();
  const items = Children.toArray(children);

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
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center"
          >
            {items.map((item, index) => (
              <div
                key={index}
                className="flex shrink-0 items-center"
                style={{ marginInlineEnd: gap }}
              >
                {item}
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
