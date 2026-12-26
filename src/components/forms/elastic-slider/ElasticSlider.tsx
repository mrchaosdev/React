import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";

export type ElasticSliderProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
  onChange?: (value: number) => void;
  className?: string;
};

const WIDTH = 400;
const EDGE = 14;

/** A native range input with a drawn line on top that dips where you hold it. */
export function ElasticSlider({ label, value, defaultValue = 50, min = 0, max = 100, step = 1, format = String, onChange, className }: ElasticSliderProps) {
  const [own, setOwn] = useState(defaultValue);
  const [held, setHeld] = useState(false);
  const now = value ?? own;
  const reduced = useReducedMotion();
  const target = EDGE + ((now - min) / (max - min)) * (WIDTH - EDGE * 2);
  const spring = { stiffness: 700, damping: 42 };
  const x = useSpring(target, spring);
  const dip = useSpring(0, { stiffness: 420, damping: 11 });
  const lean = useSpring(0, { stiffness: 300, damping: 14 });
  const last = useRef(target);

  useEffect(() => {
    if (reduced) x.jump(target);
    else {
      x.set(target);
      lean.set(Math.max(-22, Math.min(22, (last.current - target) * 1.6)));
      const rest = setTimeout(() => lean.set(0), 60);
      last.current = target;
      return () => clearTimeout(rest);
    }
    last.current = target;
  }, [target, reduced, x, lean]);
  useEffect(() => dip.set(held && !reduced ? 16 : 0), [held, reduced, dip]);

  const curve = (from: number, to: number, y: number) => `M${from} 40 C${from + (to - from) * 0.6} 40 ${to - 26} ${40 + y} ${to} ${40 + y}`;
  const left = useTransform([x, dip], ([at, y]: number[]) => curve(EDGE, at, y));
  const right = useTransform([x, dip], ([at, y]: number[]) => `M${at} ${40 + y} C${at + 26} ${40 + y} ${at + (WIDTH - EDGE - at) * 0.4} 40 ${WIDTH - EDGE} 40`);
  const handleY = useTransform(dip, (y) => 40 + y);
  const bubbleX = useTransform(x, (at) => `${(at / WIDTH) * 100}%`);
  const bubbleY = useTransform(dip, (y) => y * 0.6);

  return (
    <label className={cn("block w-full max-w-md select-none", className)}>
      <span className="block text-sm font-medium">{label}</span>
      <span className="relative mt-9 block">
        <motion.span aria-hidden style={{ left: bubbleX, y: bubbleY, rotate: lean }} className="absolute -top-7 -ml-10 w-20 origin-bottom text-center text-lg font-semibold tabular-nums">
          {format(now)}
        </motion.span>
        <svg viewBox={`0 0 ${WIDTH} 80`} aria-hidden className="block w-full overflow-visible">
          <motion.path d={right} fill="none" stroke="var(--border-strong)" strokeWidth="6" strokeLinecap="round" />
          <motion.path d={left} fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" />
          <motion.circle cx={x} cy={handleY} r="13" fill="var(--foreground)" className="[input:focus-visible+svg_&]:stroke-[var(--ring)]" />
        </svg>
        <input
          type="range"
          aria-label={label}
          aria-valuetext={format(now)}
          min={min}
          max={max}
          step={step}
          value={now}
          onChange={(event) => { const next = Number(event.target.value); setOwn(next); onChange?.(next); }}
          onPointerDown={() => setHeld(true)}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          className="absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing"
        />
      </span>
    </label>
  );
}
