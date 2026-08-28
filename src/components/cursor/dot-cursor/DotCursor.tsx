import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./dot-cursor.css";

export type DotCursorProps = {
  className?: string;
  color?: string;
  secondaryColor?: string;
  size?: number;
  ringSize?: number;
  glowSize?: number;
  ease?: number;
  interactiveSelector?: string;
  contained?: boolean;
};

export function DotCursor({
  className,
  color = "#67E8F9",
  secondaryColor = "#A78BFA",
  size = 7,
  ringSize = 34,
  glowSize = 72,
  ease = 0.22,
  interactiveSelector = "a, button, [role='button'], input, textarea, select",
  contained = false,
}: DotCursorProps) {
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const off = touch || reduced;
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringX = useSpring(dotX, { stiffness: 520 * ease, damping: 32 });
  const ringY = useSpring(dotY, { stiffness: 520 * ease, damping: 32 });
  const glowX = useSpring(dotX, { stiffness: 260 * ease, damping: 38 });
  const glowY = useSpring(dotY, { stiffness: 260 * ease, damping: 38 });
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
      setHover(Boolean((event.target as Element | null)?.closest(interactiveSelector)));
    };
    const onLeave = () => setVisible(false);
    listenOn.addEventListener("pointermove", onMove as EventListener, { passive: true });
    leaveOn.addEventListener("pointerleave", onLeave as EventListener);
    return () => {
      listenOn.removeEventListener("pointermove", onMove as EventListener);
      leaveOn.removeEventListener("pointerleave", onLeave as EventListener);
    };
  }, [off, contained, dotX, dotY, interactiveSelector]);

  if (off) return null;

  const activeRing = hover ? ringSize * 1.85 : ringSize;
  const activeGlow = hover ? glowSize * 1.25 : glowSize;

  return (
    <span
      ref={wrapperRef}
      aria-hidden
      className={cn("chaos-dot-cursor", contained ? "is-contained" : "is-fixed", visible && "is-visible", hover && "is-hovering", className)}
      style={{ "--dc-color": color, "--dc-secondary": secondaryColor } as React.CSSProperties}
    >
      <motion.span className="chaos-dot-cursor__glow" style={{ x: glowX, y: glowY, width: activeGlow, height: activeGlow, marginLeft: -activeGlow / 2, marginTop: -activeGlow / 2 }} />
      <motion.span className="chaos-dot-cursor__ring" style={{ x: ringX, y: ringY, width: activeRing, height: activeRing, marginLeft: -activeRing / 2, marginTop: -activeRing / 2 }} />
      <motion.span className="chaos-dot-cursor__dot" style={{ x: dotX, y: dotY, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }} />
    </span>
  );
}

export default DotCursor;
