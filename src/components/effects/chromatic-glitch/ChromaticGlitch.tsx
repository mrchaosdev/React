import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./chromatic-glitch.css";

export type ChromaticGlitchProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function ChromaticGlitch({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: ChromaticGlitchProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-chromatic-glitch", disabled && "is-disabled", className)}>
      <div className={cn("chaos-chromatic-glitch__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default ChromaticGlitch;
