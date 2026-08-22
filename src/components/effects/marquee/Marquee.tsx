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
 *
 * The gap between items is a trailing margin on every item — including the
 * last one of each copy — rather than flex `gap`. Flex `gap` only sits
 * *between* elements, so the two copies would end up narrower than half the
 * track and -50% would overshoot the seam by half a gap, stuttering once
 * per loop. A trailing margin makes each copy's own width already include
 * its share of spacing, so -50% of the doubled track lands exactly on the
 * boundary between the two copies, every time.
 *
 * Every item wrapper is itself `flex`, not a plain block. A padded `<span>`
 * (a pill badge, say) is `display: inline` by default, and an inline
 * element's vertical padding paints past its box without adding to the
 * height its block ancestors measure — the row ends up shorter than the
 * pill and `overflow-hidden` clips the pill's top and bottom. Making the
 * wrapper a flex container blockifies whatever child it's given, so its
 * full padded height is what gets measured, regardless of what element the
 * caller passed in.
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
  const trailingMargin = vertical ? { marginBottom: gap } : { marginInlineEnd: gap };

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
          "flex w-max items-center",
          vertical ? "flex-col" : "flex-row",
          vertical
            ? "animate-[chaos-marquee-y_var(--marquee-duration)_linear_infinite]"
            : "animate-[chaos-marquee-x_var(--marquee-duration)_linear_infinite]",
          pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
        )}
        style={{
          ["--marquee-duration" as string]: `${speed}s`,
          animationDirection: reversed ? "reverse" : "normal",
        }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className={cn("flex items-center", vertical ? "flex-col" : "flex-row")}
          >
            {items.map((item, index) => (
              <div
                key={index}
                className="flex shrink-0 items-center"
                style={trailingMargin}
              >
                {item}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
