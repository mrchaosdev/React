import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./pixel-burst.css";

export type PixelBurstProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function PixelBurst({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: PixelBurstProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-pixel-burst", disabled && "is-disabled", className)}>
      <div className={cn("chaos-pixel-burst__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default PixelBurst;
