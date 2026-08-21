import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { randomBetween } from "@/lib/colors";

export type MeteorsProps = {
  className?: string;
  count?: number;
  /** Seconds a meteor takes to cross. */
  duration?: number;
  color?: string;
  angle?: number;
};

/**
 * Falling streaks. Positions are randomised once with useMemo — a re-render
 * never reshuffles the sky.
 */
export function Meteors({
  className,
  count = 16,
  duration = 5,
  color = "var(--primary)",
  angle = 215,
}: MeteorsProps) {
  const meteors = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        left: randomBetween(-10, 110),
        top: randomBetween(-20, 40),
        delay: randomBetween(0, duration),
        life: randomBetween(duration * 0.6, duration * 1.4),
        length: randomBetween(60, 160),
      })),
    [count, duration],
  );

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{ ["--meteor-angle" as string]: `${angle}deg` }}
    >
      {meteors.map((meteor, index) => (
        <span
          key={index}
          className="absolute size-[2px] rotate-[var(--meteor-angle)] rounded-full animate-[chaos-meteor_var(--life)_linear_infinite]"
          style={{
            left: `${meteor.left}%`,
            top: `${meteor.top}%`,
            background: color,
            boxShadow: `0 0 8px 1px ${color}`,
            ["--life" as string]: `${meteor.life}s`,
            animationDelay: `${meteor.delay}s`,
          }}
        >
          <span
            className="absolute top-1/2 right-0 h-px -translate-y-1/2"
            style={{
              width: meteor.length,
              background: `linear-gradient(90deg, transparent, ${color})`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
