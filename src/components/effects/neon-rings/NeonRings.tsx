import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./neon-rings.css";

export type NeonRingsProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function NeonRings({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: NeonRingsProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-neon-rings", disabled && "is-disabled", className)}>
      <div className={cn("chaos-neon-rings__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default NeonRings;
