import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./liquid-metal.css";

export type LiquidMetalProps = {
  children?: ReactNode;
  className?: string;
  text?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function LiquidMetal({
  children,
  className,
  text,
  speed = 6,
  intensity = 1,
  disabled = false,
}: LiquidMetalProps) {
  const style = {
    "--lm-speed": `${speed}s`,
    "--lm-opacity": intensity,
  } as CSSProperties;

  return (
    <span style={style} className={cn("chaos-liquid-metal", disabled && "is-disabled", className)} data-text={text}>
      {children ?? text}
    </span>
  );
}

export default LiquidMetal;
