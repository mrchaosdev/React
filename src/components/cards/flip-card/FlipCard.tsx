import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FlipCardProps = {
  front: ReactNode;
  back: ReactNode;
  className?: string;
  trigger?: "hover" | "click";
  direction?: "horizontal" | "vertical";
  duration?: number;
};

/**
 * 3D flip card — one perspective wrapper, one rotating inner face, front and
 * back positioned back-to-back with backface-visibility hidden.
 *
 * Under reduced motion the flip becomes an instant swap: same end state,
 * no spin.
 */
export function FlipCard({
  front,
  back,
  className,
  trigger = "hover",
  direction = "horizontal",
  duration = 0.6,
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const reduced = useReducedMotion();

  const handlers =
    trigger === "click"
      ? { onClick: () => setFlipped((f) => !f) }
      : {
          onMouseEnter: () => setFlipped(true),
          onMouseLeave: () => setFlipped(false),
        };

  const axis = direction === "horizontal" ? "rotateY" : "rotateX";

  return (
    <div
      className={cn("relative [perspective:1200px]", className)}
      {...handlers}
    >
      <div
        className="relative size-full [transform-style:preserve-3d]"
        style={{
          transition: reduced ? "none" : `transform ${duration}s cubic-bezier(0.65,0,0.35,1)`,
          transform: flipped ? `${axis}(180deg)` : `${axis}(0deg)`,
        }}
      >
        <div className="absolute inset-0 [backface-visibility:hidden]">{front}</div>
        <div
          className="absolute inset-0 [backface-visibility:hidden]"
          style={{ transform: `${axis}(180deg)` }}
        >
          {back}
        </div>
      </div>
    </div>
  );
}
