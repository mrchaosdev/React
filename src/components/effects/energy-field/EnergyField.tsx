import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./energy-field.css";

export type EnergyFieldProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function EnergyField({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: EnergyFieldProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-energy-field", disabled && "is-disabled", className)}>
      <div className={cn("chaos-energy-field__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default EnergyField;
