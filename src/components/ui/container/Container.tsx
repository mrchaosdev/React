import type { ComponentType, ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: "sm" | "md" | "lg" | "full";
};

const SIZES = {
  // sm is a reading measure that stays on the shared left edge, not centred
  sm: "max-w-3xl ml-[max(0px,calc((100%-var(--container))/2))] mr-auto",
  md: "mx-auto max-w-[var(--container)]",
  lg: "mx-auto max-w-[var(--container)]",
  full: "max-w-none",
} as const;

/** The only place horizontal page padding is decided. */
export function Container({
  as = "div",
  size = "lg",
  className,
  ...props
}: ContainerProps) {
  // `as` is `ElementType`, and once anything in the app imports
  // @react-three/fiber, its global `JSX.IntrinsicElements` merge (mesh,
  // group, points, ...) makes TypeScript's structural check across that
  // widened union collapse a plain `className: string` down to `never`.
  // Rendering through a plainly-typed alias sidesteps that union entirely
  // — `as` itself stays `ElementType` in the public props, unaffected.
  const Tag = as as unknown as ComponentType<HTMLAttributes<HTMLElement>>;
  return (
    <Tag
      className={cn("w-full px-[var(--gutter)]", SIZES[size], className)}
      {...props}
    />
  );
}
