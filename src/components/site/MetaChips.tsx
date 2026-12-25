import { cn } from "@/lib/cn";
import type { ComponentMeta } from "@/types/component";

const MOBILE_LABEL = {
  full: "Full on mobile",
  reduced: "Reduced on mobile",
  disabled: "Off on mobile",
} as const;

/** One quiet line of facts about a component. */
export function MetaChips({
  meta,
  className,
}: {
  meta: ComponentMeta;
  className?: string;
}) {
  const facts = [
    `Engine: ${meta.engine}`,
    `${meta.performance[0].toUpperCase()}${meta.performance.slice(1)} cost`,
    MOBILE_LABEL[meta.mobile],
    meta.reducedMotion ? "Respects reduced motion" : "No reduced-motion mode",
    ...(meta.status === "stable" ? [] : [`Status: ${meta.status}`]),
  ];

  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]",
        className,
      )}
    >
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}
