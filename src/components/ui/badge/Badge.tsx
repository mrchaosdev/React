import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "primary" | "success" | "warning" | "outline";
  dot?: boolean;
  pulse?: boolean;
};

const VARIANTS = {
  default: "bg-[var(--surface-3)] text-[var(--muted)]",
  primary:
    "bg-[color-mix(in_oklab,var(--primary)_18%,transparent)] text-[var(--primary)]",
  success: "bg-emerald-500/15 text-emerald-400",
  warning: "bg-amber-500/15 text-amber-400",
  outline: "border border-[var(--border-strong)] text-[var(--muted)]",
} as const;

export function Badge({
  variant = "default",
  dot = false,
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide",
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span className="relative flex size-1.5">
          {pulse ? (
            <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-70" />
          ) : null}
          <span className="size-1.5 rounded-full bg-current" />
        </span>
      ) : null}
      {children}
    </span>
  );
}
