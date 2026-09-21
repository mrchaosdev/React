import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./icon-effect.css";

export type IconEffectKind =
  | "bounce"
  | "spin"
  | "pulse"
  | "wiggle"
  | "flip"
  | "glow"
  | "nudge"
  | "orbit";

export type IconEffectProps = {
  /** The icon. Any icon set, or an inline `<svg>`. */
  children: ReactNode;
  className?: string;
  effect?: IconEffectKind;
  /** `hover` plays once per hover — including a hover on the parent button. */
  trigger?: "hover" | "always";
  /** Seconds for one play. */
  speed?: number;
  /** Scales how far the effect travels. 1 is the designed amount. */
  intensity?: number;
  /** Glow and orbit accent. Defaults to the icon's own colour. */
  color?: string;
  disabled?: boolean;
};

/**
 * Motion for an icon, without touching the icon.
 *
 * Icon sets ship glyphs, not behaviour, so every project ends up
 * re-inventing the same hover animations one utility class at a time. This
 * wraps any icon and animates the wrapper, so the same eight effects work
 * on lucide, Heroicons, a raw `<svg>` or an emoji in a span — nothing here
 * knows or cares what is inside it.
 *
 * `trigger="hover"` also fires when the *parent* is hovered, which is what
 * an icon inside a button almost always wants.
 *
 * The wrapper is presentational: it adds no role and no label. Give the
 * icon `aria-hidden` and label the control, exactly as you would without it.
 */
export function IconEffect({
  children,
  className,
  effect = "bounce",
  trigger = "hover",
  speed = 0.6,
  intensity = 1,
  color,
  disabled = false,
}: IconEffectProps) {
  const style = {
    "--icon-speed": `${speed}s`,
    "--icon-intensity": intensity,
    ...(color ? { "--icon-color": color } : null),
  } as CSSProperties;

  return (
    <span
      style={style}
      className={cn(
        "chaos-icon-effect",
        `is-${effect}`,
        trigger === "always" ? "is-always" : "is-hover",
        disabled && "is-disabled",
        className,
      )}
    >
      {effect === "orbit" && !disabled ? (
        <span aria-hidden className="chaos-icon-effect__satellite" />
      ) : null}
      <span className="chaos-icon-effect__shape">{children}</span>
    </span>
  );
}

export default IconEffect;
