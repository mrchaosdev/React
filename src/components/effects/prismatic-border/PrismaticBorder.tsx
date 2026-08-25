import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./prismatic-border.css";

export type PrismaticBorderProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  radius?: number;
  disabled?: boolean;
};

export function PrismaticBorder({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  radius = 24,
  disabled = false,
}: PrismaticBorderProps) {
  const style = {
    "--pb-speed": `${speed}s`,
    "--pb-opacity": intensity,
    "--pb-radius": `${radius}px`,
  } as CSSProperties;

  return (
    <div
      style={style}
      className={cn("chaos-prismatic-border", disabled && "is-disabled", className)}
    >
      <div className={cn("chaos-prismatic-border__content", contentClassName)}>
        {children}
      </div>
    </div>
  );
}

export default PrismaticBorder;
