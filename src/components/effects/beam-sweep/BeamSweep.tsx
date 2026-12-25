import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./beam-sweep.css";

export type BeamSweepProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function BeamSweep({
  children,
  className,
  contentClassName,
  speed = 4,
  intensity = 1,
  disabled = false,
}: BeamSweepProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-beam-sweep", disabled && "is-disabled", className)}>
      <div className={cn("chaos-beam-sweep__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default BeamSweep;
