import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tilt } from "@/components/effects/tilt/Tilt";
import { Spotlight } from "@/components/effects/spotlight/Spotlight";
import { GlowBorder } from "@/components/effects/glow-border/GlowBorder";
import { BorderBeam } from "@/components/effects/border-beam/BorderBeam";

export type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  /** Toggle each layer independently. */
  tilt?: boolean;
  glow?: boolean;
  beam?: boolean;
  color?: string;
  padding?: string;
};

/**
 * The composition example from the blueprint, shipped as a component:
 *
 *   Tilt → GlowBorder → Spotlight → content
 *
 * Nothing here is new code — it is four primitives stacked in the order that
 * reads best. Copy it and reorder to taste.
 */
export function SpotlightCard({
  children,
  className,
  tilt = true,
  glow = true,
  beam = false,
  color = "var(--primary)",
  padding = "p-6",
}: SpotlightCardProps) {
  const inner = (
    <Spotlight className="h-full border-0 bg-transparent" color={color}>
      <div className={cn("relative h-full", padding)}>
        {beam ? <BorderBeam color={color} duration={7} /> : null}
        {children}
      </div>
    </Spotlight>
  );

  const bordered = glow ? (
    <GlowBorder hoverOnly color={color} className="h-full">
      {inner}
    </GlowBorder>
  ) : (
    <div className="h-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
      {inner}
    </div>
  );

  return tilt ? (
    <Tilt max={8} glare={false} className={cn("h-full", className)}>
      {bordered}
    </Tilt>
  ) : (
    <div className={cn("h-full", className)}>{bordered}</div>
  );
}
