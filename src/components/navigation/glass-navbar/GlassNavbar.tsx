import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type GlassNavItem = { id: string; label: string };

export type GlassNavbarProps = {
  items: GlassNavItem[];
  brand?: ReactNode;
  action?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  className?: string;
};

/** Responsive glass navbar with a shared active pill and animated mobile sheet. */
export function GlassNavbar({
  items,
  brand,
  action,
  value,
  defaultValue,
  onChange,
  className,
}: GlassNavbarProps) {
  const indicatorId = useId();
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id);
  const [open, setOpen] = useState(false);
  const active = value ?? internal;

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
    setOpen(false);
  };

  return (
    <nav className={cn("@container relative z-20 w-full", className)} aria-label="Primary navigation">
      <div className="relative flex min-h-16 items-center justify-between gap-3 rounded-[22px] border border-white/12 bg-black/55 px-3 shadow-[0_22px_70px_rgba(0,0,0,.38)] backdrop-blur-2xl @sm:px-4">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />
        <div className="flex min-w-0 shrink-0 items-center">{brand}</div>

        <div className="hidden items-center gap-1 @md:flex">
          {items.map((item) => {
            const selected = item.id === active;
            return (
              <button type="button" key={item.id} onClick={() => select(item.id)} className={cn("relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors", selected ? "text-white" : "text-white/48 hover:text-white/85")}>
                {selected ? <motion.span layoutId={indicatorId} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 30 }} className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.11] shadow-[inset_0_1px_rgba(255,255,255,.08)]" /> : null}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 @md:block">{action}</div>
        <button type="button" className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-white @md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((current) => !current)}>
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div initial={{ opacity: 0, y: reduced ? 0 : -10, scale: reduced ? 1 : 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduced ? 0 : -8, scale: reduced ? 1 : 0.98 }} transition={{ duration: reduced ? 0 : 0.2 }} className="absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-[22px] border border-white/12 bg-[#0a0a0d]/95 p-2 shadow-2xl backdrop-blur-2xl @md:hidden">
            {items.map((item, index) => (
              <button type="button" key={item.id} onClick={() => select(item.id)} className={cn("flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm transition-colors", item.id === active ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/[0.06] hover:text-white")}>
                <span>{item.label}</span><span className="font-mono text-[10px] text-white/25">0{index + 1}</span>
              </button>
            ))}
            {action ? <div className="mt-2 border-t border-white/8 p-2">{action}</div> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </nav>
  );
}

export default GlassNavbar;
