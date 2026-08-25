import { useId, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DashboardSidebarItem = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: ReactNode;
};

export type DashboardSidebarSection = {
  label?: string;
  items: DashboardSidebarItem[];
};

export type DashboardSidebarProps = {
  sections: DashboardSidebarSection[];
  brand?: ReactNode;
  footer?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  accentColor?: string;
  className?: string;
};

/** Full dashboard sidebar with controlled/uncontrolled active and collapsed state. */
export function DashboardSidebar({
  sections,
  brand,
  footer,
  value,
  defaultValue,
  onChange,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  accentColor = "#8b5cf6",
  className,
}: DashboardSidebarProps) {
  const firstId = sections[0]?.items[0]?.id;
  const indicatorId = useId();
  const reduced = useReducedMotion();
  const [internalActive, setInternalActive] = useState(defaultValue ?? firstId);
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const active = value ?? internalActive;
  const collapsed = controlledCollapsed ?? internalCollapsed;

  const select = (id: string) => {
    if (value === undefined) setInternalActive(id);
    onChange?.(id);
  };
  const toggle = () => {
    const next = !collapsed;
    if (controlledCollapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const style = { "--sidebar-accent": accentColor } as CSSProperties;

  return (
    <motion.aside
      style={style}
      animate={{ width: collapsed ? 76 : 258 }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
      className={cn("relative flex h-full max-w-full shrink-0 flex-col overflow-hidden border-r border-white/8 bg-[#0b0b0e] text-white", className)}
    >
      <div className="flex h-[74px] shrink-0 items-center justify-between gap-3 border-b border-white/8 px-[17px]">
        <div className="min-w-0 shrink-0">{brand}</div>
        {!collapsed ? <button type="button" onClick={toggle} aria-label="Collapse sidebar" className="grid size-9 shrink-0 place-items-center rounded-xl text-white/35 transition-colors hover:bg-white/[0.06] hover:text-white"><PanelLeftClose className="size-4" /></button> : null}
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
        {collapsed ? <button type="button" onClick={toggle} aria-label="Expand sidebar" className="mb-4 grid h-10 w-full place-items-center rounded-xl border border-white/8 text-white/40 hover:bg-white/[0.05] hover:text-white"><PanelLeftOpen className="size-4" /></button> : null}
        <div className="space-y-5">
          {sections.map((section, sectionIndex) => (
            <section key={section.label ?? sectionIndex}>
              {section.label && !collapsed ? <p className="mb-2 px-3 font-mono text-[9px] tracking-[0.2em] text-white/25 uppercase">{section.label}</p> : null}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const selected = item.id === active;
                  return (
                    <button type="button" key={item.id} title={collapsed ? item.label : undefined} aria-current={selected ? "page" : undefined} onClick={() => select(item.id)} className={cn("group relative flex h-11 w-full items-center gap-3 overflow-hidden rounded-xl px-3 text-sm transition-colors", selected ? "text-white" : "text-white/42 hover:bg-white/[0.045] hover:text-white/80")}>
                      {selected ? <motion.span layoutId={indicatorId} transition={reduced ? { duration: 0 } : undefined} className="absolute inset-0 rounded-xl border border-white/8 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--sidebar-accent)_22%,transparent),rgba(255,255,255,.035))]" /> : null}
                      <item.icon className={cn("relative size-[18px] shrink-0", selected && "text-[var(--sidebar-accent)]")} />
                      {!collapsed ? <span className="relative min-w-0 flex-1 truncate text-left">{item.label}</span> : null}
                      {!collapsed && item.badge ? <span className="relative shrink-0">{item.badge}</span> : null}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      {footer ? <div className="shrink-0 border-t border-white/8 p-3">{footer}</div> : null}
    </motion.aside>
  );
}

export default DashboardSidebar;
