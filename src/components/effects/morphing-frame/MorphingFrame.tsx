import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./morphing-frame.css";

export type MorphingFrameProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function MorphingFrame({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: MorphingFrameProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-morphing-frame", disabled && "is-disabled", className)}>
      <div className={cn("chaos-morphing-frame__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default MorphingFrame;
