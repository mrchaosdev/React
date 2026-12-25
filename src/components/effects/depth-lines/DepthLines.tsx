import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./depth-lines.css";

export type DepthLinesProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function DepthLines({
  children,
  className,
  contentClassName,
  speed = 1.2,
  intensity = 1,
  disabled = false,
}: DepthLinesProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-depth-lines", disabled && "is-disabled", className)}>
      <div className={cn("chaos-depth-lines__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default DepthLines;
