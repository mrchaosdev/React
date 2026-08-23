import type { ComponentType, ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: "sm" | "md" | "lg" | "full";
};

const SIZES = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-[var(--container)]",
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
      className={cn("mx-auto w-full px-5 sm:px-6", SIZES[size], className)}
      {...props}
    />
  );
}
