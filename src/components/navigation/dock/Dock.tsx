import { useRef, type ComponentType, type RefObject } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/cn";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DockItem = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  onClick?: () => void;
};

export type DockProps = {
  items: DockItem[];
  className?: string;
  /** Base icon size in px. */
  size?: number;
  /** Size at the pointer's exact position. */
  magnification?: number;
  /** How far the magnification falls off, in px. */
  distance?: number;
};

function DockIcon({
  item,
  mouseX,
  containerRef,
  size,
  magnification,
  distance,
}: {
  item: DockItem;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  containerRef: RefObject<HTMLDivElement | null>;
  size: number;
  magnification: number;
  distance: number;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  const widthSync = useTransform(mouseX, (value) => {
    const node = ref.current;
    const container = containerRef.current;
    if (!node || !container) return size;
    const nodeRect = node.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const center = nodeRect.left + nodeRect.width / 2 - containerRect.left;
    const delta = Math.abs(value - center);
    if (delta > distance) return size;
    const scale = 1 - delta / distance;
    return size + (magnification - size) * scale;
  });

  const width = useSpring(widthSync, { stiffness: 320, damping: 22 });

  return (
    <motion.button
      ref={ref}
      title={item.label}
      onClick={item.onClick}
      style={{ width, height: width }}
      className="relative grid shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-3)]"
    >
      <item.icon className="size-[45%]" />
    </motion.button>
  );
}

/**
 * macOS-style dock: icons magnify based on distance from the pointer along
 * the x axis. Falls back to a flat, evenly-sized row on touch and under
 * reduced motion, since neither has a hovering pointer to react to.
 */
export function Dock({
  items,
  className,
  size = 44,
  magnification = 72,
  distance = 110,
}: DockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(Infinity);
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const flat = touch || reduced;

  return (
    <div
      ref={containerRef}
      onPointerMove={(event) => {
        if (flat) return;
        const rect = event.currentTarget.getBoundingClientRect();
        mouseX.set(event.clientX - rect.left);
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
      className={cn(
        "flex items-end gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5",
        className,
      )}
    >
      {items.map((item) =>
        flat ? (
          <button
            key={item.id}
            title={item.label}
            onClick={item.onClick}
            style={{ width: size, height: size }}
            className="grid shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <item.icon className="size-[45%]" />
          </button>
        ) : (
          <DockIcon
            key={item.id}
            item={item}
            mouseX={mouseX}
            containerRef={containerRef}
            size={size}
            magnification={magnification}
            distance={distance}
          />
        ),
      )}
    </div>
  );
}
