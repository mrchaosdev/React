import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import "./hologram-card.css";

export type HologramCardProps = {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  speed?: number;
  intensity?: number;
  disabled?: boolean;
};

export function HologramCard({
  children,
  className,
  contentClassName,
  speed = 8,
  intensity = 0.9,
  disabled = false,
}: HologramCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const tip = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    ref.current?.classList.add("is-held");
    ref.current?.style.setProperty("--hc-x", String(((event.clientX - box.left) / box.width) * 100));
    ref.current?.style.setProperty("--hc-y", String(((event.clientY - box.top) / box.height) * 100));
  };
  const style = {
    "--hc-speed": `${speed}s`,
    "--hc-opacity": intensity,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      style={style}
      onPointerMove={disabled ? undefined : tip}
      onPointerLeave={() => ref.current?.classList.remove("is-held")}
      className={cn("chaos-hologram-card", disabled && "is-disabled", className)}
    >
      <div className={cn("chaos-hologram-card__content", contentClassName)}>{children}</div>
    </div>
  );
}

export default HologramCard;
