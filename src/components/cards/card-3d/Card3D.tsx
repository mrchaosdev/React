import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type Card3DProps = {
  /** The flat backdrop — usually the card's border/surface/background. */
  children: ReactNode;
  /** Content that pops toward the viewer. Each item gets its own depth. */
  layers?: ReactNode[];
  className?: string;
  /** Max tilt, in degrees. */
  max?: number;
  /** How far the deepest layer pushes toward the viewer, in px. */
  depth?: number;
  perspective?: number;
  glare?: boolean;
  disabled?: boolean;
};

const SPRING = { stiffness: 220, damping: 22 } as const;

/**
 * A card with real depth, not just a tilt. `children` is the flat backdrop;
 * each entry in `layers` is a separate plane pushed toward the viewer with
 * `translateZ`, furthest layer first — so a badge or heading floats visibly
 * in front of the card face as the pointer moves, instead of the whole card
 * just rotating as one flat sheet.
 *
 * `perspective` lives on the outer wrapper (not the card itself), which is
 * what makes each layer's `translateZ` read as actual separation instead of
 * a no-op — translateZ does nothing without an ancestor perspective.
 */
export function Card3D({
  children,
  layers = [],
  className,
  max = 14,
  depth = 60,
  perspective = 1000,
  glare = true,
  disabled = false,
}: Card3DProps) {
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

  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const glareX = useTransform(sx, (v) => `${(v * 100).toFixed(1)}%`);
  const glareY = useTransform(sy, (v) => `${(v * 100).toFixed(1)}%`);

  const onMove = (event: React.PointerEvent) => {
    if (off) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  };

  const step = layers.length > 0 ? depth / layers.length : 0;

  return (
    <div
      style={{ perspective: off ? undefined : perspective }}
      className={cn("relative", className)}
    >
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerEnter={() => hover.set(1)}
        onPointerLeave={reset}
        style={
          off
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
        className="relative size-full will-change-transform"
      >
        {children}

        {!off &&
          layers.map((layer, index) => (
            <div
              key={index}
              style={{
                transform: `translateZ(${step * (index + 1)}px)`,
                transformStyle: "preserve-3d",
              }}
              className="pointer-events-none absolute inset-0"
            >
              {layer}
            </div>
          ))}

        {off && layers.map((layer, index) => <div key={index}>{layer}</div>)}

        {glare && !off ? (
          <motion.div
            aria-hidden
            style={{
              opacity: glareOpacity,
              ["--glare-x" as string]: glareX,
              ["--glare-y" as string]: glareY,
              backgroundImage:
                "radial-gradient(circle at var(--glare-x) var(--glare-y), color-mix(in oklab, white 35%, transparent), transparent 60%)",
              transform: "translateZ(1px)",
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
          />
        ) : null}
      </motion.div>
    </div>
  );
}
