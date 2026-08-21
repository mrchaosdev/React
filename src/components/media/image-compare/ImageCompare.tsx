import { useCallback, useRef, useState, type ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/cn";

export type ImageCompareProps = {
  before: ReactNode;
  after: ReactNode;
  className?: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Initial handle position, 0–100. */
  defaultPosition?: number;
  color?: string;
};

/**
 * Before/after slider. `before` and `after` are ReactNode, not hardcoded
 * `<img>` props — pass an image, a gradient, or anything else.
 */
export function ImageCompare({
  before,
  after,
  className,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultPosition = 50,
  color = "var(--primary)",
}: ImageCompareProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(defaultPosition);
  const dragging = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  const onPointerDown = (event: React.PointerEvent) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromClientX(event.clientX);
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragging.current) return;
    setFromClientX(event.clientX);
  };

  const onPointerUp = (event: React.PointerEvent) => {
    dragging.current = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") setPosition((p) => Math.max(0, p - 3));
    if (event.key === "ArrowRight") setPosition((p) => Math.min(100, p + 3));
  };

  return (
    <div
      ref={ref}
      className={cn(
        "relative aspect-video w-full touch-none overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] select-none",
        className,
      )}
      onPointerMove={onPointerMove}
    >
      <div className="absolute inset-0">{after}</div>
      <span className="absolute top-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
        {afterLabel}
      </span>

      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {before}
        <span className="absolute top-3 left-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
          {beforeLabel}
        </span>
      </div>

      <div
        className="absolute inset-y-0 w-0.5"
        style={{ left: `${position}%`, background: color }}
      />

      <button
        role="slider"
        aria-label="Comparison position"
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
        style={{ left: `${position}%`, borderColor: color }}
        className="absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-2 bg-[var(--surface)] shadow-[var(--shadow-md)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <GripVertical className="size-4" style={{ color }} />
      </button>
    </div>
  );
}
