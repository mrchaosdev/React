import { useId, useState, type ComponentType, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FloatingRailItem = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  notice?: boolean;
};

export type FloatingRailProps = {
  items: FloatingRailItem[];
  footerItems?: FloatingRailItem[];
  brand?: ReactNode;
  profile?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  defaultExpanded?: boolean;
  expandOnHover?: boolean;
  className?: string;
};

/** Floating icon rail that opens into a labelled sidebar on hover or focus. */
export function FloatingRail({
  items,
  footerItems = [],
  brand,
  profile,
  value,
  defaultValue,
  onChange,
  defaultExpanded = false,
  expandOnHover = true,
  className,
}: FloatingRailProps) {
  const indicatorId = useId();
  const reduced = useReducedMotion();
  const [internalActive, setInternalActive] = useState(defaultValue ?? items[0]?.id);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const active = value ?? internalActive;
  const select = (id: string) => {
    if (value === undefined) setInternalActive(id);
    onChange?.(id);
  };

  const renderItem = (item: FloatingRailItem) => {
    const selected = item.id === active;
    return (
      <button type="button" key={item.id} title={!expanded ? item.label : undefined} aria-current={selected ? "page" : undefined} onClick={() => select(item.id)} className={cn("group relative flex h-12 w-full items-center gap-3 overflow-hidden rounded-2xl px-[14px] text-sm transition-colors", selected ? "text-white" : "text-white/38 hover:bg-white/[0.055] hover:text-white/80")}>
        {selected ? <motion.span layoutId={indicatorId} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 30 }} className="absolute inset-0 rounded-2xl border border-white/10 bg-white/[0.085] shadow-[inset_0_1px_rgba(255,255,255,.06)]" /> : null}
        <span className="relative grid size-5 shrink-0 place-items-center"><item.icon className="size-[18px]" />{item.notice ? <span className="absolute -top-1 -right-1 size-1.5 rounded-full bg-rose-400 ring-2 ring-[#0b0b0e]" /> : null}</span>
        <span className="relative min-w-0 flex-1 truncate text-left">{item.label}</span>
      </button>
    );
  };

  return (
    <motion.aside
      animate={{ width: expanded ? 218 : 68 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 310, damping: 30 }}
      onPointerEnter={() => expandOnHover && setExpanded(true)}
      onPointerLeave={() => expandOnHover && setExpanded(defaultExpanded)}
      onFocus={() => expandOnHover && setExpanded(true)}
      onBlur={(event) => {
        if (expandOnHover && !event.currentTarget.contains(event.relatedTarget as Node)) setExpanded(defaultExpanded);
      }}
      className={cn("flex h-full max-w-full shrink-0 flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[#0b0b0e]/92 p-2 shadow-[0_30px_80px_rgba(0,0,0,.48)] backdrop-blur-2xl", className)}
    >
      <div className="mb-3 flex h-12 shrink-0 items-center gap-3 overflow-hidden px-[10px]">{brand}</div>
      <div className="h-px shrink-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="flex-1 space-y-1 py-3">{items.map(renderItem)}</div>
      {footerItems.length ? <div className="space-y-1 border-t border-white/8 pt-3">{footerItems.map(renderItem)}</div> : null}
      {profile ? <div className="mt-2 overflow-hidden border-t border-white/8 pt-2">{profile}</div> : null}
    </motion.aside>
  );
}

export default FloatingRail;
