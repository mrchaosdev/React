import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ShimmerButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: string;
  secondaryColor?: string;
  /** Seconds per lap of the rotating border. */
  speed?: number;
  background?: string;
};

/**
 * Self-contained button with a rotating conic-gradient border, built from
 * one pseudo-element-style span and a mask — no wrapper effect needed.
 */
export const ShimmerButton = forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      children,
      className,
      color = "var(--primary)",
      secondaryColor = "var(--secondary)",
      speed = 3,
      background = "var(--surface)",
      style,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          "group/shimmer relative isolate inline-flex h-11 items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium text-[var(--foreground)] transition-transform active:scale-[0.98]",
          className,
        )}
        style={
          {
            "--shimmer-speed": `${speed}s`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <span
          aria-hidden
          className="absolute inset-0 -z-10 animate-[chaos-beam-spin_var(--shimmer-speed)_linear_infinite] rounded-full"
          style={{
            background: `conic-gradient(from var(--beam-angle), transparent 0%, ${color} 20%, ${secondaryColor} 35%, transparent 55%)`,
          }}
        />
        <span
          aria-hidden
          className="absolute inset-[1.5px] -z-10 rounded-full"
          style={{ background }}
        />
        <span className="relative">{children}</span>
      </button>
    );
  },
);
ShimmerButton.displayName = "ShimmerButton";
