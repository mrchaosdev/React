import { useEffect, useRef, useState } from "react";
import { animate, useInView as useMotionInView } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type CountUpProps = {
  to: number;
  from?: number;
  className?: string;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Thousand separators via Intl. */
  separator?: boolean;
  once?: boolean;
};

/** Number that counts up when it scrolls into view. */
export function CountUp({
  to,
  from = 0,
  className,
  duration = 1.6,
  decimals = 0,
  prefix = "",
  suffix = "",
  separator = true,
  once = true,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useMotionInView(ref, { once, amount: 0.4 });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setValue(to);
      return;
    }
    const controls = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, from, to, duration, reduced]);

  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: separator,
  }).format(value);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
