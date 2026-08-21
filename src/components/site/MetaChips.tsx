import { Cpu, Gauge, Smartphone, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ComponentMeta } from "@/types/component";

const PERF_COLOR = {
  light: "text-emerald-400",
  medium: "text-amber-400",
  heavy: "text-rose-400",
} as const;

const MOBILE_LABEL = {
  full: "mobile: full",
  reduced: "mobile: reduced",
  disabled: "mobile: off",
} as const;

const STATUS_COLOR = {
  stable: "text-emerald-400",
  experimental: "text-amber-400",
  lab: "text-[var(--secondary)]",
  draft: "text-[var(--muted)]",
  deprecated: "text-rose-400",
} as const;

/** The at-a-glance row: engine, performance, mobile, status. */
export function MetaChips({
  meta,
  className,
  compact = false,
}: {
  meta: ComponentMeta;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1">
        <Cpu className="size-3" />
        {meta.engine}
      </span>
      <span className={cn("inline-flex items-center gap-1", PERF_COLOR[meta.performance])}>
        <Gauge className="size-3" />
        {meta.performance}
      </span>
      {compact ? null : (
        <span className="inline-flex items-center gap-1">
          <Smartphone className="size-3" />
          {MOBILE_LABEL[meta.mobile]}
        </span>
      )}
      <span className={cn("inline-flex items-center gap-1", STATUS_COLOR[meta.status])}>
        <Zap className="size-3" />
        {meta.status}
      </span>
    </div>
  );
}
