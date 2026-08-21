import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DotCursorProps = {
  className?: string;
  color?: string;
  size?: number;
  ringSize?: number;
  /** How tightly the ring's spring trails the dot. Lower is lazier. */
  ease?: number;
  /** Selector for elements that should grow the ring, e.g. "a, button". */
  interactiveSelector?: string;
  /** Confine to the parent box instead of tracking the whole window. */
  contained?: boolean;
};

/**
 * Two-part cursor: a dot that tracks the pointer exactly and a ring that
 * trails behind on a spring and grows over interactive elements.
 *
 * Renders nothing on touch devices or under reduced motion — a custom
 * cursor a finger cannot see is dead weight (blueprint §42).
 */
export function DotCursor({
  className,
  color = "var(--primary)",
  size = 8,
  ringSize = 32,
  ease = 0.2,
  interactiveSelector = "a, button, [role='button'], input, textarea, select",
  contained = false,
}: DotCursorProps) {
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const off = touch || reduced;

  const wrapperRef = useRef<HTMLSpanElement>(null);
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringX = useSpring(dotX, { stiffness: 500 * ease, damping: 34 });
  const ringY = useSpring(dotY, { stiffness: 500 * ease, damping: 34 });

  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (off) return;

    const host = contained ? wrapperRef.current?.parentElement : null;
    const listenOn: EventTarget = host ?? window;
    const leaveOn: EventTarget = host ?? document;

    const onMove = (event: PointerEvent) => {
      const [x, y] = host
        ? (() => {
            const rect = host.getBoundingClientRect();
            return [event.clientX - rect.left, event.clientY - rect.top];
          })()
        : [event.clientX, event.clientY];

      dotX.set(x);
      dotY.set(y);
      setVisible(true);
      const target = event.target as Element | null;
      setHover(Boolean(target?.closest(interactiveSelector)));
    };
    const onLeave = () => setVisible(false);

    listenOn.addEventListener("pointermove", onMove as EventListener, {
      passive: true,
    });
    leaveOn.addEventListener("pointerleave", onLeave as EventListener);
    return () => {
      listenOn.removeEventListener("pointermove", onMove as EventListener);
      leaveOn.removeEventListener("pointerleave", onLeave as EventListener);
    };
  }, [off, contained, dotX, dotY, interactiveSelector]);

  if (off) return null;

  return (
    <span
      ref={wrapperRef}
      aria-hidden
      className={cn(
        "pointer-events-none inset-0 z-[100] transition-opacity duration-200",
        contained ? "absolute" : "fixed",
        visible ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      <motion.span
        className="absolute top-0 left-0 rounded-full"
        style={{
          x: dotX,
          y: dotY,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          background: color,
        }}
      />
      <motion.span
        className="absolute top-0 left-0 rounded-full border transition-[width,height,border-color] duration-200"
        style={{
          x: ringX,
          y: ringY,
          width: hover ? ringSize * 1.6 : ringSize,
          height: hover ? ringSize * 1.6 : ringSize,
          marginLeft: (hover ? -ringSize * 1.6 : -ringSize) / 2,
          marginTop: (hover ? -ringSize * 1.6 : -ringSize) / 2,
          borderColor: color,
          borderWidth: 1.5,
          opacity: hover ? 0.9 : 0.5,
        }}
      />
    </span>
  );
}
