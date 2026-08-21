import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type AuroraProps = {
  className?: string;
  colors?: [string, string, string];
  /** Seconds per drift cycle. Lower is faster. */
  speed?: number;
  intensity?: number;
  blur?: number;
  /** Adds a fine grain over the light to kill gradient banding. */
  grain?: boolean;
};

/**
 * Three blurred colour fields drifting over each other.
 * Pure CSS: no canvas, no WebGL, no per-frame JS.
 */
export function Aurora({
  className,
  colors = ["var(--primary)", "var(--secondary)", "var(--accent)"],
  speed = 18,
  intensity = 0.55,
  blur = 80,
  grain = true,
}: AuroraProps) {
  const style = {
    "--aurora-speed": `${speed}s`,
    "--aurora-blur": `${blur}px`,
    opacity: intensity,
  } as CSSProperties;

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div
        className="absolute inset-[-25%] blur-[var(--aurora-blur)]"
        style={style}
      >
        {colors.map((color, index) => (
          <span
            key={index}
            className="absolute inset-0 animate-[chaos-aurora-drift_var(--aurora-speed)_ease-in-out_infinite_alternate]"
            style={{
              background: `radial-gradient(${45 + index * 12}% ${55 - index * 8}% at ${25 + index * 25}% ${35 + index * 18}%, ${color}, transparent 70%)`,
              animationDelay: `${index * -(speed / 3)}s`,
              mixBlendMode: "screen",
            }}
          />
        ))}
      </div>
      {grain ? (
        <span className="absolute inset-0 opacity-[0.16] [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
      ) : null}
    </div>
  );
}
