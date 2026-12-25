import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./radar-ping.css";

export type RadarContact = {
  /** Degrees clockwise from the top. */
  bearing: number;
  /** 0 is the centre, 1 is the rim. */
  range: number;
  label?: string;
};

export type RadarPingProps = {
  contacts?: RadarContact[];
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

const CONTACTS: RadarContact[] = [
  { bearing: 48, range: 0.62 },
  { bearing: 141, range: 0.38 },
  { bearing: 262, range: 0.74 },
];

export function RadarPing({
  contacts = CONTACTS,
  children,
  className,
  contentClassName,
  speed = 5,
  intensity = 1,
  disabled = false,
}: RadarPingProps) {
  const style = {
    "--fx-speed": `${speed}s`,
    "--fx-opacity": intensity,
  } as CSSProperties;

  return (
    <div style={style} className={cn("chaos-radar-ping", disabled && "is-disabled", className)}>
      <div className="chaos-radar-ping__scope" />
      {contacts.map(({ bearing, range, label }, index) => (
        <span
          key={index}
          className="chaos-radar-ping__contact"
          style={{ "--bearing": `${bearing}deg`, "--range": range, "--turn": (((bearing % 360) + 360) % 360) / 360 } as CSSProperties}
        >
          {label ? <span className="chaos-radar-ping__label">{label}</span> : null}
        </span>
      ))}
      {children ? <div className={cn("chaos-radar-ping__content", contentClassName)}>{children}</div> : null}
    </div>
  );
}

export default RadarPing;
