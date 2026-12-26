import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type GlowBorderProps = {
  children: ReactNode;
  className?: string;
  color?: string;
  secondaryColor?: string;
  /** Border thickness in px. */
  width?: number;
  radius?: number;
  blur?: number;
  intensity?: number;
  /** Seconds for the colours to go round once. 0 keeps them still. */
  speed?: number;
  /** Show the glow only while hovered. */
  hoverOnly?: boolean;
  disabled?: boolean;
};

/**
 * Conic gradient border with a blurred copy behind it doing the glow.
 * Wraps anything — card, button, image.
 */
export function GlowBorder({
  children,
  className,
  color = "var(--primary)",
  secondaryColor = "var(--secondary)",
  width = 1,
  radius = 14,
  blur = 18,
  intensity = 0.7,
  speed = 0,
  hoverOnly = false,
  disabled = false,
}: GlowBorderProps) {
  const light: CSSProperties = {
    // --beam-angle is registered as an angle in animations.css, so it can be tweened
    background: `conic-gradient(from var(${speed ? "--beam-angle" : "--glow-angle"}, 0deg), ${color}, ${secondaryColor}, ${color})`,
    animation: speed ? `chaos-beam-spin ${speed}s linear infinite` : undefined,
  };

  const style = {
    "--glow-radius": `${radius}px`,
    "--glow-width": `${width}px`,
    "--glow-blur": `${blur}px`,
    "--glow-opacity": intensity,
  } as CSSProperties;

  return (
    <div
      className={cn("group/glow relative isolate", className)}
      style={style}
      data-disabled={disabled || undefined}
    >
      {!disabled ? (
        <>
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute -inset-[var(--glow-width)] -z-10 rounded-[calc(var(--glow-radius)+var(--glow-width))]",
              "transition-opacity duration-300",
              hoverOnly
                ? "opacity-0 group-hover/glow:opacity-[var(--glow-opacity)]"
                : "opacity-[var(--glow-opacity)]",
            )}
            style={light}
          />
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute -inset-[2px] -z-20 rounded-[var(--glow-radius)] blur-[var(--glow-blur)]",
              "transition-opacity duration-300",
              hoverOnly
                ? "opacity-0 group-hover/glow:opacity-[var(--glow-opacity)]"
                : "opacity-[var(--glow-opacity)]",
            )}
            style={light}
          />
        </>
      ) : null}
      <div
        className="relative overflow-hidden rounded-[var(--glow-radius)] bg-[var(--surface)]"
        style={{ borderRadius: radius }}
      >
        {children}
      </div>
    </div>
  );
}
