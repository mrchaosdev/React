import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Check, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type SlideButtonProps = {
  children: string;
  doneLabel?: string;
  onConfirm?: () => void;
  className?: string;
};

export function SlideButton({ children, doneLabel = "Done", onConfirm, className }: SlideButtonProps) {
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);
  const reduced = useReducedMotion();
  const at = useMotionValue(0);
  const left = useTransform(at, (now) => `calc(${now} * (100% - 3.5rem) / 100)`);
  const fill = useTransform(at, (now) => `calc(3.5rem + ${now} * (100% - 3.5rem) / 100)`);
  const fade = useTransform(at, [0, 55], [1, 0]);

  useEffect(() => at.set(value), [value, at]);

  const confirm = () => {
    setDone(true);
    setValue(100);
    onConfirm?.();
  };
  const letGo = () => {
    if (done) return;
    if (value >= 92) return confirm();
    if (reduced) return setValue(0);
    animate(at, 0, { type: "spring", stiffness: 420, damping: 24, velocity: -300 }).then(() => setValue(0));
  };

  return (
    <div className={cn("relative h-16 w-full max-w-xs overflow-hidden rounded-full bg-[var(--surface-3)] p-1 select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[var(--ring)]", className)}>
      <div className="relative size-full">
        <motion.span aria-hidden style={{ width: fill }} className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary)]" />
        <motion.span aria-hidden style={{ opacity: done ? 0 : fade }} className="absolute inset-0 grid place-items-center pl-12 text-base font-semibold">{children}</motion.span>
        <span aria-hidden className={cn("absolute inset-0 grid place-items-center text-base font-semibold text-[var(--on-primary)] transition-opacity duration-300", !done && "opacity-0")}>{doneLabel}</span>
        <motion.span aria-hidden style={{ left }} className="absolute top-0 grid size-14 place-items-center rounded-full bg-[var(--foreground)] text-[var(--background)]">
          {done ? <Check className="size-6" /> : <ChevronsRight className="size-6" />}
        </motion.span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        disabled={done}
        aria-label={children}
        aria-valuetext={done ? doneLabel : `${value}%`}
        onChange={(event) => {
          const next = Number(event.target.value);
          // a press on the far end must not count as a slide
          if (next - value < 40) setValue(next);
        }}
        onKeyDown={(event) => {
          if (event.key !== "End" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const next = event.key === "End" ? 100 : Math.min(100, value + 20);
          if (next === 100) confirm();
          else setValue(next);
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onBlur={letGo}
        className="absolute inset-0 m-0 size-full cursor-grab touch-pan-y appearance-none opacity-0 active:cursor-grabbing [&::-moz-range-thumb]:size-16 [&::-webkit-slider-thumb]:size-16 [&::-webkit-slider-thumb]:appearance-none"
      />
      <span role="status" className="sr-only">{done ? doneLabel : ""}</span>
    </div>
  );
}
