import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./energy-field.css";

export type EnergyFieldProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  /** Corner radius in px. */
  radius?: number;
  intensity?: number;
  disabled?: boolean;
};

export function EnergyField({
  children,
  className,
  contentClassName,
  speed = 1,
  radius = 20,
  intensity = 1,
  disabled = false,
}: EnergyFieldProps) {
  const id = `chaos-arc-${useId().replace(/[^\w-]/g, "")}`;
  const style = {
    "--ef-radius": `${radius}px`,
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-energy-field", disabled && "is-disabled", className)}>
      <svg aria-hidden className="chaos-energy-field__defs">
        <filter id={id} x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
          <feTurbulence type="turbulence" baseFrequency="0.028" numOctaves="3" result="noise">
            {/* a new pattern every step: arcs jump, they do not flow */}
            <animate attributeName="seed" values="1;2;3;4;5;6;7;8;9;10;11;12" dur={`${speed}s`} calcMode="discrete" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className={cn("chaos-energy-field__content", contentClassName)}>{children}</div>
      <span aria-hidden className="chaos-energy-field__arc chaos-energy-field__arc--wide" style={{ filter: `url(#${id}) blur(1px)` }} />
      <span aria-hidden className="chaos-energy-field__arc" style={{ filter: `url(#${id})` }} />
    </div>
  );
}

export default EnergyField;
