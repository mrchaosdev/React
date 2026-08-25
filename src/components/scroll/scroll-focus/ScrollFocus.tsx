import { useRef, type ReactNode, type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ScrollFocusProps = {
  children: ReactNode | ReactNode[];
  className?: string;
  itemClassName?: string;
  container?: RefObject<HTMLElement | null>;
  blur?: number;
  scale?: number;
  distance?: number;
  dimOpacity?: number;
};

function FocusItem({
  children,
  className,
  container,
  blur,
  scale,
  distance,
  dimOpacity,
  reduced,
}: {
  children: ReactNode;
  className?: string;
  container?: RefObject<HTMLElement | null>;
  blur: number;
  scale: number;
  distance: number;
  dimOpacity: number;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.28, 0.5, 0.72, 1], [dimOpacity, 0.68, 1, 0.68, dimOpacity]);
  const itemScale = useTransform(scrollYProgress, [0, 0.5, 1], [scale, 1, scale]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [distance, 0, -distance]);
  const filter = useTransform(scrollYProgress, [0, 0.36, 0.5, 0.64, 1], [
    `blur(${blur}px)`,
    `blur(${blur * 0.35}px)`,
    "blur(0px)",
    `blur(${blur * 0.35}px)`,
    `blur(${blur}px)`,
  ]);

  return (
    <motion.div
      ref={ref}
      style={reduced ? undefined : { opacity, scale: itemScale, y, filter }}
      className={cn("origin-center will-change-[transform,filter,opacity]", className)}
    >
      {children}
    </motion.div>
  );
}

/** Elements sharpen, brighten and grow as they cross the viewport centre. */
export function ScrollFocus({
  children,
  className,
  itemClassName,
  container,
  blur = 8,
  scale = 0.86,
  distance = 34,
  dimOpacity = 0.22,
}: ScrollFocusProps) {
  const reduced = useReducedMotion();
  const items = Array.isArray(children) ? children : [children];

  return (
    <div className={cn("relative", className)}>
      {items.map((child, index) => (
        <FocusItem
          key={index}
          className={itemClassName}
          container={container}
          blur={blur}
          scale={scale}
          distance={distance}
          dimOpacity={dimOpacity}
          reduced={reduced}
        >
          {child}
        </FocusItem>
      ))}
    </div>
  );
}

export default ScrollFocus;
