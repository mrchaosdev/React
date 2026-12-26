import { useEffect, useId, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
};

function Sheet({ onClose, title, children, className }: Omit<BottomSheetProps, "open">) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useDragControls();
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = dialog.current;
    const before = document.documentElement.style.overflow;
    const opener = document.activeElement as HTMLElement | null;
    if (node && !node.open) node.showModal?.();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = before;
      node?.close?.();
      // the dialog is already out of the page here, so the browser cannot hand focus back itself
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent p-0 text-[var(--foreground)] backdrop:bg-transparent"
    >
      <motion.div aria-hidden onClick={onClose} className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
      <motion.div
        drag="y"
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 1 }}
        onDragEnd={(_, info) => (info.offset.y > 120 || info.velocity.y > 600) && onClose()}
        initial={reduced ? { opacity: 0 } : { y: "100%" }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0 } : { y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className={cn("absolute inset-x-0 bottom-0 mx-auto flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-[1.75rem] bg-[var(--surface-2)] after:absolute after:inset-x-0 after:top-full after:h-[50vh] after:bg-[var(--surface-2)]", className)}
      >
        <div onPointerDown={(event) => drag.start(event)} className="cursor-grab touch-none px-6 pt-3 pb-2 active:cursor-grabbing">
          <span aria-hidden className="mx-auto block h-1.5 w-12 rounded-full bg-[var(--border-strong)]" />
          <div className="mt-3 flex items-center justify-between gap-4">
            <h2 id={id} className="text-2xl font-semibold tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} onPointerDown={(event) => event.stopPropagation()} className="h-10 rounded-full bg-[var(--surface-3)] px-4 text-sm font-medium">Close</button>
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain px-6 pt-2 pb-8">{children}</div>
      </motion.div>
    </dialog>
  );
}

export function BottomSheet({ open, ...props }: BottomSheetProps) {
  return <AnimatePresence>{open ? <Sheet key="sheet" {...props} /> : null}</AnimatePresence>;
}
