import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./orbital-glow.css";

export type OrbitalGlowProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  color?: string;
  secondaryColor?: string;
  disabled?: boolean;
};

export function OrbitalGlow({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 0.9,
  color = "var(--primary)",
  secondaryColor = "var(--secondary)",
  disabled = false,
}: OrbitalGlowProps) {
  const style = {
    "--og-speed": `${speed}s`,
    "--og-opacity": intensity,
    "--og-color": color,
    "--og-color-2": secondaryColor,
  } as CSSProperties;

  return (
    <div
      style={style}
      className={cn("chaos-orbital-glow", disabled && "is-disabled", className)}
    >
      <span aria-hidden className="chaos-orbital-glow__orb chaos-orbital-glow__orb--one" />
      <span aria-hidden className="chaos-orbital-glow__orb chaos-orbital-glow__orb--two" />
      <div className={cn("chaos-orbital-glow__content", contentClassName)}>
        {children}
      </div>
    </div>
  );
}

export default OrbitalGlow;
