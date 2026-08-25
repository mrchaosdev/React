import { useId, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type SpotlightNavItem = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
};

export type SpotlightNavbarProps = {
  items: SpotlightNavItem[];
  leading?: ReactNode;
  trailing?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  spotlightColor?: string;
  compact?: boolean;
  className?: string;
};

/** Dark pill navigation with a local pointer spotlight and shared active capsule. */
export function SpotlightNavbar({
  items,
  leading,
  trailing,
  value,
  defaultValue,
  onChange,
  spotlightColor = "#8b5cf6",
  compact = false,
  className,
}: SpotlightNavbarProps) {
  const ref = useRef<HTMLElement>(null);
  const indicatorId = useId();
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? internal;

  const select = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  };

  const style = { "--spotlight": spotlightColor } as CSSProperties;

  return (
    <div className="@container flex w-full max-w-full justify-center">
      <nav
        ref={ref}
        style={style}
        aria-label="Primary navigation"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
          event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
          event.currentTarget.style.setProperty("--spot-opacity", "1");
        }}
        onPointerLeave={(event) =>
          event.currentTarget.style.setProperty("--spot-opacity", "0")
        }
        className={cn(
          "relative flex w-fit max-w-full items-center gap-1 overflow-hidden rounded-full border border-white/10 bg-[#0b0b0e]/90 p-1.5 shadow-[0_18px_55px_rgba(0,0,0,.42)] backdrop-blur-xl",
          className,
        )}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-px opacity-[var(--spot-opacity,0)] transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(150px circle at var(--spot-x,50%) var(--spot-y,50%), color-mix(in srgb, var(--spotlight) 24%, transparent), transparent 70%)",
          }}
        />
        {leading ? <div className="relative shrink-0 px-1.5">{leading}</div> : null}
        <div className="relative flex min-w-0 items-center gap-0.5">
          {items.map((item) => {
            const selected = item.id === active;
            return (
              <button
                type="button"
                key={item.id}
                title={item.label}
                aria-current={selected ? "page" : undefined}
                onClick={() => select(item.id)}
                className={cn(
                  "relative flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-xs font-medium transition-colors @sm:px-4",
                  selected ? "text-white" : "text-white/42 hover:text-white/85",
                  compact && "px-2.5 @sm:px-3",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={indicatorId}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 31 }
                    }
                    className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.09] shadow-[inset_0_1px_rgba(255,255,255,.08)]"
                  />
                ) : null}
                {item.icon ? <item.icon className="relative size-4" /> : null}
                <span
                  className={cn(
                    "relative",
                    item.icon && "hidden @sm:inline",
                    compact && "hidden",
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        {trailing ? <div className="relative shrink-0 pl-1">{trailing}</div> : null}
      </nav>
    </div>
  );
}

export default SpotlightNavbar;
