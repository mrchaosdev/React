import { cn } from "@/lib/cn";

export type SpinnerProps = {
  className?: string;
  variant?: "ring" | "dots" | "bars";
  size?: number;
  color?: string;
  speed?: number;
};

/** Ring border-spin. */
function Ring({ size, color, speed }: { size: number; color: string; speed: number }) {
  return (
    <span
      className="inline-block animate-[chaos-spin_var(--spin-speed)_linear_infinite] rounded-full border-[3px] border-current opacity-90"
      style={{
        width: size,
        height: size,
        color,
        borderTopColor: "transparent",
        borderRightColor: "transparent",
        ["--spin-speed" as string]: `${speed}s`,
      }}
    />
  );
}

/** Three dots bouncing out of phase. */
function Dots({ size, color, speed }: { size: number; color: string; speed: number }) {
  const dot = size / 3.4;
  return (
    <span className="inline-flex items-center gap-[0.4em]" style={{ height: size }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="animate-[chaos-dot-bounce_var(--dot-speed)_ease-in-out_infinite] rounded-full"
          style={{
            width: dot,
            height: dot,
            background: color,
            animationDelay: `${(i * speed) / 4}s`,
            ["--dot-speed" as string]: `${speed}s`,
          }}
        />
      ))}
    </span>
  );
}

/** Equalizer-style bars. */
function Bars({ size, color, speed }: { size: number; color: string; speed: number }) {
  const barWidth = size / 5;
  return (
    <span className="inline-flex items-end gap-[0.2em]" style={{ height: size }}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="animate-[chaos-bar-scale_var(--bar-speed)_ease-in-out_infinite] rounded-full"
          style={{
            width: barWidth,
            height: "100%",
            background: color,
            animationDelay: `${(i * speed) / 6}s`,
            ["--bar-speed" as string]: `${speed}s`,
          }}
        />
      ))}
    </span>
  );
}

/** Minimal loading indicator in three flavours: ring, dots, bars. */
export function Spinner({
  className,
  variant = "ring",
  size = 24,
  color = "var(--primary)",
  speed = 0.8,
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn("inline-flex items-center justify-center", className)}
    >
      {variant === "ring" ? <Ring size={size} color={color} speed={speed} /> : null}
      {variant === "dots" ? <Dots size={size} color={color} speed={speed * 1.5} /> : null}
      {variant === "bars" ? <Bars size={size} color={color} speed={speed * 1.2} /> : null}
    </span>
  );
}
