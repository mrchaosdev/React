import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type AnimatedGradientProps = {
  className?: string;
  colors?: string[];
  /** Seconds per full cycle. */
  speed?: number;
  variant?: "linear" | "conic" | "mesh";
  opacity?: number;
  blur?: number;
};

/**
 * Three flavours of moving gradient in one component:
 * a panning linear, a rotating conic, and a soft mesh of radial blobs.
 */
export function AnimatedGradient({
  className,
  colors = ["var(--primary)", "var(--secondary)", "var(--accent)"],
  speed = 12,
  variant = "mesh",
  opacity = 0.7,
  blur = 0,
}: AnimatedGradientProps) {
  const base: CSSProperties = {
    opacity,
    filter: blur ? `blur(${blur}px)` : undefined,
  };

  if (variant === "mesh") {
    return (
      <div
        aria-hidden
        className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
        style={base}
      >
        {colors.map((color, index) => (
          <span
            key={index}
            className="absolute size-[70%] rounded-full mix-blend-screen animate-[chaos-mesh-float_var(--mesh-speed)_ease-in-out_infinite_alternate]"
            style={{
              background: `radial-gradient(circle, ${color}, transparent 65%)`,
              left: `${8 + index * 26}%`,
              top: `${index % 2 === 0 ? -10 : 18}%`,
              ["--mesh-speed" as string]: `${speed + index * 2}s`,
              animationDelay: `${index * -3}s`,
            }}
          />
        ))}
      </div>
    );
  }

  const image =
    variant === "conic"
      ? `conic-gradient(from 0deg, ${[...colors, colors[0]].join(", ")})`
      : `linear-gradient(110deg, ${[...colors, colors[0]].join(", ")})`;

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0",
        variant === "conic"
          ? "animate-[chaos-spin_var(--gradient-speed)_linear_infinite]"
          : "animate-[chaos-gradient-pan_var(--gradient-speed)_ease-in-out_infinite]",
        className,
      )}
      style={{
        ...base,
        backgroundImage: image,
        backgroundSize: variant === "conic" ? "100% 100%" : "300% 100%",
        ["--gradient-speed" as string]: `${speed}s`,
      }}
    />
  );
}
