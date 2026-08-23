import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { randomBetween, withAlpha } from "@/lib/colors";

export type MeteorsProps = {
  className?: string;
  count?: number;
  /** Seconds a meteor takes to cross. */
  duration?: number;
  color?: string;
  angle?: number;
};

/**
 * Falling streaks with a glowing head and a tail that trails behind it.
 * Positions are randomised once with useMemo — a re-render never reshuffles
 * the sky.
 *
 * The tail sits on the trailing side of the head, not the leading side.
 * `translateX` moves the head toward local -x; a tail attached on the -x
 * side of the head (extending further in the direction of travel) would
 * sit *ahead* of the head as it moves, reading as a bright spike out front
 * with a dim head lagging behind it — backwards for a comet. Attaching the
 * tail on the +x side, fading away from the head, keeps it correctly
 * trailing wherever the head has already been.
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
        length: randomBetween(80, 200),
      })),
    [count, duration],
  );

  const glow = withAlpha(color, 0.65);
  const glowSoft = withAlpha(color, 0.35);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{ ["--meteor-angle" as string]: `${angle}deg` }}
    >
      {meteors.map((meteor, index) => (
        <span
          key={index}
          className="absolute size-[3px] rounded-full rotate-[var(--meteor-angle)] animate-[chaos-meteor_var(--life)_linear_infinite]"
          style={{
            left: `${meteor.left}%`,
            top: `${meteor.top}%`,
            background: "#fff",
            boxShadow: `0 0 2px 1px #fff, 0 0 8px 2px ${glow}, 0 0 20px 6px ${glowSoft}`,
            ["--life" as string]: `${meteor.life}s`,
            animationDelay: `${meteor.delay}s`,
          }}
        >
          <span
            className="absolute top-1/2 left-full h-px -translate-y-1/2"
            style={{
              width: meteor.length,
              background: `linear-gradient(90deg, ${color}, ${withAlpha(color, 0)} 90%)`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
