import { useId, useMemo } from "react";
import { cn } from "@/lib/cn";

export type SparklineProps = {
  data: number[];
  className?: string;
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  fill?: boolean;
  /** Draw a dot on the last point. */
  dot?: boolean;
};

/**
 * Inline mini line chart. Pure SVG, auto-scaled to the data range — no
 * charting library for what is essentially one polyline.
 */
export function Sparkline({
  data,
  className,
  width = 120,
  height = 32,
  color = "var(--primary)",
  strokeWidth = 1.5,
  fill = true,
  dot = true,
}: SparklineProps) {
  const gradientId = useId();

  const { linePath, areaPath, last } = useMemo(() => {
    if (data.length === 0) {
      return { linePath: "", areaPath: "", last: null as [number, number] | null };
    }

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const pad = strokeWidth;
    const innerH = height - pad * 2;
    const step = data.length > 1 ? width / (data.length - 1) : 0;

    const points = data.map((value, index) => {
      const x = index * step;
      const y = pad + innerH - ((value - min) / range) * innerH;
      return [x, y] as [number, number];
    });

    const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
    const area = `${line} L${points[points.length - 1][0]},${height} L0,${height} Z`;

    return { linePath: line, areaPath: area, last: points[points.length - 1] };
  }, [data, width, height, strokeWidth]);

  if (!linePath) return null;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
      role="img"
      aria-label={`Trend from ${data[0]} to ${data[data.length - 1]}`}
    >
      {fill ? (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
      ) : null}
      {fill ? <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" /> : null}
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dot && last ? (
        <circle cx={last[0]} cy={last[1]} r={strokeWidth * 1.8} fill={color} />
      ) : null}
    </svg>
  );
}
