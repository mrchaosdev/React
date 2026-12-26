import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { Check, Undo2, X } from "lucide-react";
import { cn } from "@/lib/cn";

type Side = "left" | "right";
export type SwipeDeckProps = {
  cards: { id: string; content: ReactNode }[];
  leftLabel?: string;
  rightLabel?: string;
  onSwipe?: (id: string, side: Side) => void;
  empty?: ReactNode;
  className?: string;
};

function Card({ depth, leave, onThrow, leftLabel, rightLabel, children }: { depth: number; leave: Side; onThrow: (side: Side) => void; leftLabel: string; rightLabel: string; children: ReactNode }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-18, 18]);
  const yes = useTransform(x, [30, 110], [0, 1]);
  const no = useTransform(x, [-110, -30], [1, 0]);
  const reduced = useReducedMotion();
  const end = (_: unknown, { offset, velocity }: PanInfo) => {
    if (Math.abs(offset.x) > 110 || Math.abs(velocity.x) > 550) onThrow(offset.x + velocity.x * 0.2 > 0 ? "right" : "left");
  };
  return (
    <motion.div
      inert={depth > 0}
      drag={depth === 0 ? "x" : false}
      dragSnapToOrigin
      dragElastic={1}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={end}
      custom={leave}
      variants={{
        rest: { y: depth * 14, scale: 1 - depth * 0.05, opacity: depth > 2 ? 0 : 1 },
        gone: (side: Side) => (reduced ? { opacity: 0 } : { x: side === "right" ? 520 : -520, opacity: 0, transition: { duration: 0.32 } }),
      }}
      initial={{ y: 28, scale: 0.9, opacity: 0 }}
      animate="rest"
      exit="gone"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      style={{ x, rotate, zIndex: 10 - depth }}
      className={cn("absolute inset-0 touch-pan-y overflow-hidden rounded-[1.5rem] border border-[var(--border-strong)] bg-[var(--surface-2)] shadow-[var(--shadow-md)] select-none", depth === 0 && "cursor-grab active:cursor-grabbing")}
    >
      {children}
      <motion.span aria-hidden style={{ opacity: yes }} className="absolute top-5 left-5 -rotate-12 rounded-[var(--radius-md)] bg-[var(--primary)] px-4 py-1.5 text-2xl font-bold text-[var(--on-primary)]">{rightLabel}</motion.span>
      <motion.span aria-hidden style={{ opacity: no }} className="absolute top-5 right-5 rotate-12 rounded-[var(--radius-md)] bg-[var(--foreground)] px-4 py-1.5 text-2xl font-bold text-[var(--background)]">{leftLabel}</motion.span>
    </motion.div>
  );
}

export function SwipeDeck({ cards, leftLabel = "No", rightLabel = "Yes", onSwipe, empty = "That was the last one.", className }: SwipeDeckProps) {
  const [at, setAt] = useState(0);
  const [leave, setLeave] = useState<Side>("right");
  const [said, setSaid] = useState("");
  const throwCard = (side: Side) => {
    if (at >= cards.length) return;
    setLeave(side);
    setAt(at + 1);
    setSaid(`${side === "right" ? rightLabel : leftLabel}. ${cards.length - at - 1} left`);
    onSwipe?.(cards[at].id, side);
  };
  const button = "grid place-items-center rounded-full transition-transform active:scale-90 disabled:opacity-35";

  return (
    <div
      className={cn("w-full max-w-[17rem]", className)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") throwCard("left");
        if (event.key === "ArrowRight") throwCard("right");
      }}
    >
      <div className="relative aspect-[4/5]">
        <div className="absolute inset-0 grid place-items-center rounded-[1.5rem] border-2 border-dashed border-[var(--border-strong)] p-6 text-center text-[var(--muted)]">{at >= cards.length ? empty : null}</div>
        <AnimatePresence custom={leave}>
          {cards.slice(at, at + 4).map((card, depth) => (
            <Card key={card.id} depth={depth} leave={leave} onThrow={throwCard} leftLabel={leftLabel} rightLabel={rightLabel}>{card.content}</Card>
          ))}
        </AnimatePresence>
      </div>
      <div className="relative mt-11 flex items-center justify-center gap-4">
        <button type="button" aria-label={leftLabel} disabled={at >= cards.length} onClick={() => throwCard("left")} className={cn(button, "size-14 bg-[var(--surface-3)]")}><X aria-hidden className="size-6" /></button>
        <button type="button" aria-label="Undo" disabled={at === 0} onClick={() => { setAt(at - 1); setSaid("Brought one back"); }} className={cn(button, "size-11 text-[var(--muted)]")}><Undo2 aria-hidden className="size-5" /></button>
        <button type="button" aria-label={rightLabel} disabled={at >= cards.length} onClick={() => throwCard("right")} className={cn(button, "size-14 bg-[var(--primary)] text-[var(--on-primary)]")}><Check aria-hidden className="size-6" /></button>
      </div>
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
}
