import type { ElementType, HTMLAttributes } from "react";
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
  as: Tag = "div",
  size = "lg",
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full px-5 sm:px-6", SIZES[size], className)}
      {...props}
    />
  );
}
