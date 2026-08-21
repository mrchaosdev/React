import { useMemo } from "react";
import { cn } from "@/lib/cn";

export type NoiseProps = {
  className?: string;
  opacity?: number;
  /** Higher = finer grain. */
  frequency?: number;
  /** Jitter the grain each frame, like film. */
  animate?: boolean;
  blend?: "overlay" | "soft-light" | "normal" | "screen";
};

/**
 * SVG feTurbulence grain as an inline data URI — no image request, and it
 * scales to any size without banding.
 */
export function Noise({
  className,
  opacity = 0.06,
  frequency = 0.8,
  animate = false,
  blend = "overlay",
}: NoiseProps) {
  const url = useMemo(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23n)"/></svg>`;
    return `url("data:image/svg+xml;utf8,${svg.replace(/#/g, "%23").replace(/"/g, "'")}")`;
  }, [frequency]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0",
        animate && "animate-[chaos-noise-shift_0.6s_steps(4)_infinite]",
        className,
      )}
      style={{
        backgroundImage: url,
        opacity,
        mixBlendMode: blend,
      }}
    />
  );
}
