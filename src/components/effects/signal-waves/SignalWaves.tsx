import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./signal-waves.css";

export type SignalWavesProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function SignalWaves({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 1,
  disabled = false,
}: SignalWavesProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-signal-waves", disabled && "is-disabled", className)}>
      <div className={cn("chaos-signal-waves__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default SignalWaves;
