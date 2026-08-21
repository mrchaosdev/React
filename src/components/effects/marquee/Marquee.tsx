import { Children, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type MarqueeProps = {
  children: ReactNode;
  className?: string;
  /** Seconds for one full pass. */
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  pauseOnHover?: boolean;
  fade?: boolean;
  gap?: number;
};

/**
 * Infinite marquee. The track is duplicated once and translated by -50%,
 * which is why the loop is seamless with a single keyframe.
 */
export function Marquee({
  children,
  className,
  speed = 28,
  direction = "left",
  pauseOnHover = true,
  fade = true,
  gap = 24,
}: MarqueeProps) {
  const vertical = direction === "up" || direction === "down";
  const reversed = direction === "right" || direction === "down";
  const items = Children.toArray(children);

  return (
    <div
      className={cn(
        "group/marquee relative overflow-hidden",
        vertical ? "h-full" : "w-full",
        fade && (vertical ? "mask-fade-b" : "mask-fade-x"),
        className,
      )}
    >
      <div
        className={cn(
          "flex w-max",
          vertical ? "flex-col" : "flex-row",
          vertical
            ? "animate-[chaos-marquee-y_var(--marquee-duration)_linear_infinite]"
            : "animate-[chaos-marquee-x_var(--marquee-duration)_linear_infinite]",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
        )}
        style={{
          gap,
          ["--marquee-duration" as string]: `${speed}s`,
          animationDirection: reversed ? "reverse" : "normal",
        }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className={cn("flex shrink-0", vertical ? "flex-col" : "flex-row")}
            style={{ gap }}
          >
            {items.map((item, index) => (
              <div key={index} className="shrink-0">
                {item}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
