import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SpotlightProps = {
  children: ReactNode;
  className?: string;
  color?: string;
  size?: number;
  intensity?: number;
  /** Draw a matching highlight on the border too. */
  border?: boolean;
  /** Keep the content in the dark and let the light show it. 0 to 1, how dark. */
  reveal?: number;
  disabled?: boolean;
};

/**
 * Radial light that tracks the pointer inside its own box.
 * Pointer coordinates go into CSS custom properties on the node, so moving
 * the mouse never re-renders React.
 */
export function Spotlight({
  children,
  className,
  color = "var(--primary)",
  size = 380,
  intensity = 0.16,
  border = true,
  reveal = 0,
  disabled = false,
}: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  const onMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const node = ref.current;
      if (!node || disabled) return;
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      node.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    },
    [disabled],
  );

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]",
        className,
      )}
      style={
        {
          "--spot-size": `${size}px`,
          "--spot-color": color,
          "--spot-opacity": active && !disabled ? intensity : 0,
        } as React.CSSProperties
      }
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[var(--spot-opacity)] transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(var(--spot-size) circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot-color), transparent 70%)",
        }}
      />
      {border ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--spot-opacity)] transition-opacity duration-300"
          style={{
            padding: "1px",
            background:
              "radial-gradient(calc(var(--spot-size) * 0.6) circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot-color), transparent 70%)",
            WebkitMask:
              "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
      ) : null}
      <div className="relative">{children}</div>
      {reveal && !disabled ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(calc(var(--spot-size) / 2) circle at var(--spot-x, 50%) var(--spot-y, 50%), transparent 55%, rgb(0 0 0 / ${reveal * 0.55}) 80%, rgb(0 0 0 / ${reveal}))`,
          }}
        />
      ) : null}
    </div>
  );
}
