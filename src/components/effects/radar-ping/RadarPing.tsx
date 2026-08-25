import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./radar-ping.css";

export type RadarPingProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function RadarPing({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: RadarPingProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-radar-ping", disabled && "is-disabled", className)}>
      <div className={cn("chaos-radar-ping__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default RadarPing;
