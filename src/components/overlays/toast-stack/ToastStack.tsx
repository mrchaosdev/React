import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export type ToastOptions = { detail?: string; action?: { label: string; onClick: () => void } };
type Toast = ToastOptions & { id: number; text: string };

let toasts: Toast[] = [];
let count = 0;
const NONE: Toast[] = [];
const listeners = new Set<() => void>();
const change = (next: Toast[]) => {
  toasts = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** Call this from anywhere. It returns a function that takes the message away again. */
export function toast(text: string, options: ToastOptions = {}) {
  const id = ++count;
  change([{ ...options, id, text }, ...toasts].slice(0, 5));
  return () => dismiss(id);
}
const dismiss = (id: number) => change(toasts.filter((item) => item.id !== id));

export type ToastStackProps = {
  position?: "right" | "center";
  /** Seconds on screen. */
  duration?: number;
  /** Sit inside the nearest positioned box instead of the window. */
  contained?: boolean;
  className?: string;
};

const HEIGHT = 76;

function Item({ item, index, open, duration }: { item: Toast; index: number; open: boolean; duration: number }) {
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => dismiss(item.id), duration * 1000);
    return () => clearTimeout(timer);
  }, [open, item.id, duration]);

  return (
    <motion.li
      initial={{ y: HEIGHT, opacity: 0 }}
      animate={{ y: open ? -index * (HEIGHT + 8) : -index * 12, scale: open ? 1 : 1 - index * 0.05, opacity: !open && index > 2 ? 0 : 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.16 } }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.7}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) && dismiss(item.id)}
      style={{ zIndex: 10 - index, height: HEIGHT, transformOrigin: "50% 100%" }}
      className="absolute inset-x-0 bottom-0 flex cursor-grab touch-pan-y items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-2)] pr-2 pl-5 text-[var(--foreground)] shadow-[var(--shadow-md)] active:cursor-grabbing"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{item.text}</span>
        {item.detail ? <span className="block truncate text-sm text-[var(--muted)]">{item.detail}</span> : null}
      </span>
      {item.action ? (
        <button type="button" onClick={() => { item.action?.onClick(); dismiss(item.id); }} className="h-10 shrink-0 rounded-[var(--radius-sm)] bg-[var(--primary)] px-3.5 text-sm font-semibold text-[var(--on-primary)]">
          {item.action.label}
        </button>
      ) : null}
      <button type="button" aria-label={`Close: ${item.text}`} onClick={() => dismiss(item.id)} className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--foreground)]">
        <X aria-hidden className="size-4" />
      </button>
    </motion.li>
  );
}

export function ToastStack({ position = "right", duration = 5, contained = false, className }: ToastStackProps) {
  const items = useSyncExternalStore(subscribe, () => toasts, () => NONE);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!items.length) setOpen(false);
  }, [items.length]);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 420, damping: 36 }}>
      <section aria-label="Messages" aria-live="polite" className={cn("pointer-events-none z-[80] flex", contained ? "absolute inset-x-4 bottom-4" : "fixed inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6", position === "right" ? "justify-end" : "justify-center", className)}>
        <ol
          onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
          onPointerLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className={cn("relative w-full max-w-sm", items.length > 0 && "pointer-events-auto")}
          style={{ height: items.length ? (open ? items.length * (HEIGHT + 8) : HEIGHT) : 0 }}
        >
          <AnimatePresence>
            {items.map((item, index) => <Item key={item.id} item={item} index={index} open={open} duration={duration} />)}
          </AnimatePresence>
        </ol>
      </section>
    </MotionConfig>
  );
}
