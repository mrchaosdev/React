import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type BorderBeamProps = {
  className?: string;
  /** Length of the travelling light, in % of the perimeter. */
  size?: number;
  duration?: number;
  delay?: number;
  color?: string;
  secondaryColor?: string;
  borderWidth?: number;
  /** Softness of the light thrown off the beam, in px. 0 draws the line alone. */
  glow?: number;
  reverse?: boolean;
};

/**
 * A light that runs around the border of the nearest positioned parent.
 * Drop it inside any `relative` box — it positions itself.
 */
export function BorderBeam({
  className,
  size = 28,
  duration = 6,
  delay = 0,
  color = "var(--primary)",
  secondaryColor = "var(--secondary)",
  borderWidth = 1,
  glow = 0,
  reverse = false,
}: BorderBeamProps) {
  const style = {
    "--beam-size": `${size}%`,
    "--beam-duration": `${duration}s`,
    "--beam-delay": `${-delay}s`,
    "--beam-color": color,
    "--beam-color-2": secondaryColor,
    padding: borderWidth,
    // Inline, because the two -webkit-/standard mask utilities can be emitted
    // in an order where one resets the other and the beam fills the box.
    WebkitMask:
      "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    WebkitMaskComposite: "xor",
    maskComposite: "exclude",
    animationDirection: reverse ? "reverse" : "normal",
  } as CSSProperties;

  const beam = (
    <span
      aria-hidden
      style={style}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        "[background:conic-gradient(from_var(--beam-angle),transparent_0,var(--beam-color)_calc(var(--beam-size)*0.5),var(--beam-color-2)_var(--beam-size),transparent_calc(var(--beam-size)*1.2))]",
        "animate-[chaos-beam-spin_var(--beam-duration)_linear_infinite] [animation-delay:var(--beam-delay)]",
        className,
      )}
    />
  );
  if (!glow) return beam;

  return (
    <>
      {/* The blur sits on a parent: on the beam itself the mask would cut it off again. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ filter: `blur(${glow}px)` }}>
        {beam}
      </span>
      {beam}
    </>
  );
}
