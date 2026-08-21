import { cn } from "@/lib/cn";

export type ProgressiveBlurProps = {
  className?: string;
  /** Edge the blur grows toward. */
  side?: "top" | "bottom" | "left" | "right";
  /** Number of stacked layers — more layers, smoother ramp. */
  layers?: number;
  blur?: number;
  height?: number | string;
};

const DIRECTION = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
} as const;

/**
 * A blur that ramps up toward one edge — the trick is stacking several
 * backdrop-filter layers, each masked to a narrower band.
 */
export function ProgressiveBlur({
  className,
  side = "bottom",
  layers = 6,
  blur = 24,
  height = 120,
}: ProgressiveBlurProps) {
  const vertical = side === "top" || side === "bottom";

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute z-10", className)}
      style={{
        [side]: 0,
        ...(vertical
          ? { left: 0, right: 0, height }
          : { top: 0, bottom: 0, width: height }),
      }}
    >
      {Array.from({ length: layers }).map((_, index) => {
        const start = (index / layers) * 100;
        const mid = ((index + 1) / layers) * 100;
        const mask = `linear-gradient(${DIRECTION[side]}, transparent ${start}%, #000 ${mid}%)`;
        return (
          <div
            key={index}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${(blur / layers) * (index + 1) * 0.5}px)`,
              WebkitBackdropFilter: `blur(${(blur / layers) * (index + 1) * 0.5}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
