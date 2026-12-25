import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./glass-orbit.css";

export type GlassOrbitProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function GlassOrbit({
  children,
  className,
  contentClassName,
  speed = 12,
  intensity = 1,
  disabled = false,
}: GlassOrbitProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-glass-orbit", disabled && "is-disabled", className)}>
      <div className={cn("chaos-glass-orbit__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default GlassOrbit;
