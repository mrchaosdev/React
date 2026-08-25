import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./hologram-card.css";

export type HologramCardProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function HologramCard({
  children,
  className,
  contentClassName,
  speed = 9,
  intensity = 0.9,
  disabled = false,
}: HologramCardProps) {
  const style = {
    "--hc-speed": `${speed}s`,
    "--hc-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-hologram-card", disabled && "is-disabled", className)}>
      <div className={cn("chaos-hologram-card__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default HologramCard;
