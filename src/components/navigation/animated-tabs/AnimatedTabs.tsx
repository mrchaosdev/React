import { useId, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { animation } from "@/lib/animation";

export type Tab = { id: string; label: string };

export type AnimatedTabsProps = {
  tabs: Tab[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: "pill" | "underline";
  className?: string;
};

/**
 * Tab row with a sliding active indicator built from a shared `layoutId` —
 * Motion animates the indicator between positions on its own, no manual
 * coordinate math.
 *
 * Works controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
 */
export function AnimatedTabs({
  tabs,
  value,
  defaultValue,
  onChange,
  variant = "pill",
  className,
}: AnimatedTabsProps) {
  const indicatorId = useId();
  const [internal, setInternal] = useState(defaultValue ?? tabs[0]?.id);
  const active = value ?? internal;

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  };

  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1",
        variant === "pill"
          ? "rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
          : "gap-4 border-b border-[var(--border)]",
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => select(tab.id)}
            className={cn(
              "relative shrink-0 text-sm font-medium transition-colors",
              variant === "pill"
                ? "rounded-full px-4 py-1.5"
                : "pb-3 text-[13px]",
              isActive
                ? variant === "pill"
                  ? "text-[var(--on-primary)]"
                  : "text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]",
            )}
          >
            {isActive ? (
              <motion.span
                layoutId={indicatorId}
                transition={animation.spring.snappy}
                className={cn(
                  "absolute inset-0",
                  variant === "pill"
                    ? "rounded-full bg-[var(--primary)]"
                    : "top-auto bottom-0 h-[2px] rounded-full bg-[var(--primary)]",
                )}
              />
            ) : null}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
