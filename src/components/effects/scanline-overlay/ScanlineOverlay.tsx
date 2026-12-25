import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./scanline-overlay.css";

export type ScanlineOverlayProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  color?: string;
  disabled?: boolean;
};

export function ScanlineOverlay({
  children,
  className,
  contentClassName,
  speed = 6,
  intensity = 0.9,
  color = "var(--primary)",
  disabled = false,
}: ScanlineOverlayProps) {
  const style = {
    "--so-speed": `${speed}s`,
    "--so-opacity": intensity,
    "--so-color": color,
  } as CSSProperties;

  return (
    <div
      style={style}
      className={cn("chaos-scanline-overlay", disabled && "is-disabled", className)}
    >
      <div className={cn("chaos-scanline-overlay__content", contentClassName)}>
        {children}
      </div>
    </div>
  );
}

export default ScanlineOverlay;
