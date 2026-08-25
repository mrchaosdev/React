import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./kinetic-grid.css";

export type KineticGridProps = {
  children?: ReactNode;
  className?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function KineticGrid({
  children,
  className,
  speed = 12,
  intensity = 0.85,
  disabled = false,
}: KineticGridProps) {
  const style = {
    "--kg-speed": `${speed}s`,
    "--kg-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-kinetic-grid", disabled && "is-disabled", className)}>
      <div className="chaos-kinetic-grid__plane chaos-kinetic-grid__plane--back" />
      <div className="chaos-kinetic-grid__plane chaos-kinetic-grid__plane--front" />
      <div className="chaos-kinetic-grid__content">{children}</div>
    </div>
  );
}

export default KineticGrid;
