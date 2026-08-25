import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./plasma-field.css";

export type PlasmaFieldProps = {
  children?: ReactNode;
  className?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function PlasmaField({
  children,
  className,
  speed = 14,
  intensity = 0.95,
  disabled = false,
}: PlasmaFieldProps) {
  const style = {
    "--pf-speed": `${speed}s`,
    "--pf-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-plasma-field", disabled && "is-disabled", className)}>
      <div className="chaos-plasma-field__noise" />
      <div className="chaos-plasma-field__content">{children}</div>
    </div>
  );
}

export default PlasmaField;
