import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./signal-waves.css";

export type SignalWavesProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Where the rings start, as left and top. */
  origin?: [string, string];
  /** Rings on screen at once. */
  count?: number;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function SignalWaves({
  children,
  className,
  contentClassName,
  origin = ["50%", "50%"],
  count = 5,
  speed = 6,
  intensity = 1,
  disabled = false,
}: SignalWavesProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
    "--sw-x": origin[0],
    "--sw-y": origin[1],
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-signal-waves", disabled && "is-disabled", className)}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} aria-hidden className="chaos-signal-waves__wave" style={{ "--at": (index + 0.4) / count } as CSSProperties} />
      ))}
      <div className={cn("chaos-signal-waves__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default SignalWaves;
