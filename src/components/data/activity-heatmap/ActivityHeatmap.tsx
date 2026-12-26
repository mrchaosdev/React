import { useMemo, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export type ActivityHeatmapProps = {
  /** Counts by day, with keys such as 2026-03-14. */
  data: Record<string, number>;
  weeks?: number;
  /** Last day shown. Today when left out. */
  end?: Date;
  unit?: string;
  color?: string;
  className?: string;
};

const key = (day: Date) => `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
const STEPS = [8, 30, 52, 76, 100];

export function ActivityHeatmap({ data, weeks = 26, end, unit = "entries", color = "var(--primary)", className }: ActivityHeatmapProps) {
  const last = key(end ?? new Date());
  const days = useMemo(() => {
    const [year, month, date] = last.split("-").map(Number);
    const until = new Date(year, month - 1, date);
    // columns start on Monday, so the first one begins there too
    const count = (weeks - 1) * 7 + ((until.getDay() + 6) % 7) + 1;
    return Array.from({ length: count }, (_, i) => new Date(year, month - 1, date - count + 1 + i));
  }, [last, weeks]);
  const most = Math.max(1, ...days.map((day) => data[key(day)] ?? 0));
  const [at, setAt] = useState(days.length - 1);
  const now = days[Math.min(at, days.length - 1)];
  const total = days.reduce((sum, day) => sum + (data[key(day)] ?? 0), 0);
  const level = (day: Date) => Math.ceil(((data[key(day)] ?? 0) / most) * 4);
  const shade = (step: number) => `color-mix(in oklab, ${step ? color : "var(--foreground)"} ${STEPS[step]}%, var(--surface))`;

  const move = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -days.length, End: days.length }[event.key];
    if (!step) return;
    event.preventDefault();
    setAt(Math.min(days.length - 1, Math.max(0, at + step)));
  };

  return (
    <figure className={cn("w-full max-w-2xl", className)}>
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span aria-live="polite" className="text-lg font-semibold tabular-nums">
          {(data[key(now)] ?? 0).toLocaleString("en")} {unit} <span className="font-normal text-[var(--muted)]">on {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span>
        </span>
        <span className="text-sm text-[var(--muted)] tabular-nums">{total.toLocaleString("en")} in {weeks} weeks</span>
      </figcaption>
      <div
        role="group"
        aria-label={`${unit} by day. Arrow keys move between days.`}
        tabIndex={0}
        onKeyDown={move}
        className="grid grid-flow-col grid-rows-7 gap-[clamp(1px,0.5cqw,4px)] rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[var(--ring)]"
        style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
      >
        {days.map((day, index) => (
          <span
            key={key(day)}
            aria-hidden
            onPointerEnter={() => setAt(index)}
            onPointerDown={() => setAt(index)}
            className={cn("aspect-square rounded-[22%]", index === at && "outline-2 outline-offset-1 outline-[var(--foreground)]")}
            style={{ background: shade(level(day)) }}
          />
        ))}
      </div>
      <div aria-hidden className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
        <span>{days[0].toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
        <span className="flex items-center gap-1">Less {STEPS.map((_, step) => <i key={step} className="size-3 rounded-[3px]" style={{ background: shade(step) }} />)} More</span>
      </div>
    </figure>
  );
}
