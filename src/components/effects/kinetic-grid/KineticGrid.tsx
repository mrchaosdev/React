import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./kinetic-grid.css";

export type KineticGridProps = {
  children?: ReactNode;
  className?: string;
  columns?: number;
  rows?: number;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function KineticGrid({
  children,
  className,
  columns = 12,
  rows = 8,
  speed = 5,
  intensity = 1,
  disabled = false,
}: KineticGridProps) {
  const style = {
    "--kg-speed": `${speed}s`,
    "--kg-opacity": intensity,
    "--kg-columns": columns,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-kinetic-grid", disabled && "is-disabled", className)}>
      <div aria-hidden className="chaos-kinetic-grid__tiles">
        {Array.from({ length: columns * rows }, (_, index) => {
          const at = ((index % columns) + Math.floor(index / columns)) / (columns + rows);
          return <span key={index} className="chaos-kinetic-grid__tile" style={{ "--at": at.toFixed(3) } as CSSProperties} />;
        })}
      </div>
      <div className="chaos-kinetic-grid__content">{children}</div>
    </div>
  );
}

export default KineticGrid;
