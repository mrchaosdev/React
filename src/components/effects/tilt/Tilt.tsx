import { useCallback, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TiltProps = {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees. */
  max?: number;
  scale?: number;
  perspective?: number;
  /** Adds a specular sheen that follows the pointer. */
  glare?: boolean;
  reverse?: boolean;
  disabled?: boolean;
};

const SPRING = { stiffness: 200, damping: 20 } as const;

/** 3D pointer tilt with optional glare. Springs back to flat on leave. */
export function Tilt({
  children,
  className,
  max = 12,
  scale = 1.02,
  perspective = 900,
  glare = true,
  reverse = false,
  disabled = false,
}: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const off = disabled || touch || reduced;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);

  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);
  const glareOpacity = useSpring(hover, SPRING);

  const sign = reverse ? -1 : 1;
  const rotateX = useTransform(sy, [0, 1], [max * sign, -max * sign]);
  const rotateY = useTransform(sx, [0, 1], [-max * sign, max * sign]);
  const glareX = useTransform(sx, (v) => `${(v * 100).toFixed(2)}%`);
  const glareY = useTransform(sy, (v) => `${(v * 100).toFixed(2)}%`);

  const onMove = useCallback(
    (event: React.PointerEvent) => {
      const node = ref.current;
      if (!node || off) return;
      const rect = node.getBoundingClientRect();
      px.set((event.clientX - rect.left) / rect.width);
      py.set((event.clientY - rect.top) / rect.height);
    },
    [off, px, py],
  );

  const reset = useCallback(() => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  }, [px, py, hover]);

  if (off) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={() => hover.set(1)}
      onPointerLeave={reset}
      whileHover={{ scale }}
      transition={SPRING}
      style={{ perspective, rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={cn("relative will-change-transform", className)}
    >
      {children}
      {glare ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
          style={{
            opacity: glareOpacity,
            ["--glare-x" as string]: glareX,
            ["--glare-y" as string]: glareY,
            backgroundImage:
              "radial-gradient(circle at var(--glare-x) var(--glare-y), color-mix(in oklab, var(--foreground) 45%, transparent), transparent 55%)",
          }}
        />
      ) : null}
    </motion.div>
  );
}
