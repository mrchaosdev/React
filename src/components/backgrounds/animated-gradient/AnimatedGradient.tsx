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

  const stops = [...colors, colors[0]].join(", ");

  if (variant === "conic") {
    // The frame stays put and clips. What turns is a square with sides of width + height, which is
    // longer than the diagonal, so no corner is ever left bare. The blur sits inside the clip too.
    return (
      <div
        aria-hidden
        className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", className)}
        style={{ opacity }}
      >
        <span
          className="absolute top-1/2 left-1/2 aspect-square w-[calc(100cqw+100cqh)] -translate-1/2 animate-[chaos-spin_var(--gradient-speed)_linear_infinite] motion-reduce:animate-none"
          style={{
            filter: base.filter,
            backgroundImage: `conic-gradient(${stops})`,
            ["--gradient-speed" as string]: `${speed}s`,
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 animate-[chaos-gradient-pan_var(--gradient-speed)_ease-in-out_infinite]",
        className,
      )}
      style={{
        ...base,
        backgroundImage: `linear-gradient(110deg, ${stops})`,
        backgroundSize: "300% 100%",
        ["--gradient-speed" as string]: `${speed}s`,
      }}
    />
  );
}
