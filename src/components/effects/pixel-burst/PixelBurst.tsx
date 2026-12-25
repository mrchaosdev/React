import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./pixel-burst.css";

export type PixelBurstProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Pixels in each burst. */
  count?: number;
  /** Seconds one burst lasts. */
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

type Burst = { id: number; pixels: CSSProperties[] };

const COLORS = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--foreground)"];

export function PixelBurst({
  children,
  className,
  contentClassName,
  count = 26,
  speed = 0.9,
  intensity = 1,
  disabled = false,
}: PixelBurstProps) {
  const next = useRef(0);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const burst = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const box = event.currentTarget.getBoundingClientRect();
    // a click from the keyboard has no position, so it bursts from the middle
    const x = event.detail === 0 ? box.width / 2 : event.clientX - box.left;
    const y = event.detail === 0 ? box.height / 2 : event.clientY - box.top;
    const pixels = Array.from({ length: count }, (_, index) => {
      const angle = ((index + Math.random()) / count) * Math.PI * 2;
      const reach = 40 + Math.random() * 110;
      return {
        "--from-x": `${x}px`,
        "--from-y": `${y}px`,
        "--x": `${Math.cos(angle) * reach}px`,
        "--y": `${Math.sin(angle) * reach - 26}px`,
        "--size": `${[6, 8, 12][index % 3]}px`,
        "--life": 0.65 + Math.random() * 0.35,
        "--pixel": COLORS[index % COLORS.length],
      } as CSSProperties;
    });
    const id = next.current++;
    setBursts((all) => [...all.slice(-3), { id, pixels }]);
    window.setTimeout(() => setBursts((all) => all.filter((item) => item.id !== id)), speed * 1000 + 100);
  };

  return (
    <div
      onClick={burst}
      style={{ "--fx-speed": `${speed}s`, "--fx-opacity": intensity } as CSSProperties}
      className={cn("chaos-pixel-burst", className)}
    >
      <div className={cn("chaos-pixel-burst__content", contentClassName)}>{children}</div>
      {bursts.map((item) => item.pixels.map((pixel, index) => <span key={`${item.id}-${index}`} aria-hidden className="chaos-pixel-burst__pixel" style={pixel} />))}
    </div>
  );
}

export default PixelBurst;
