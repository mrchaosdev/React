import { useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type HoldButtonProps = {
  children: ReactNode;
  className?: string;
  /** Seconds the button must be held to confirm. */
  duration?: number;
  onConfirm?: () => void;
  confirmLabel?: ReactNode;
  color?: string;
  disabled?: boolean;
};

/**
 * Press-and-hold confirmation button — a fill bar tracks the hold with a CSS
 * transition; releasing early snaps it back instead of firing.
 */
export function HoldButton({
  children,
  className,
  duration = 1.2,
  onConfirm,
  confirmLabel,
  color = "var(--primary)",
  disabled = false,
}: HoldButtonProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const fillRef = useRef<HTMLSpanElement>(null);

  const start = () => {
    if (disabled || confirmed) return;
    setHolding(true);
  };

  const cancel = () => {
    if (confirmed) return;
    setHolding(false);
  };

  const onTransitionEnd = () => {
    if (!holding) return;
    setConfirmed(true);
    onConfirm?.();
  };

  return (
    <button
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") cancel();
      }}
      onBlur={cancel}
      className={cn(
        "relative isolate h-11 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-6 text-sm font-medium select-none disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <span
        ref={fillRef}
        aria-hidden
        onTransitionEnd={onTransitionEnd}
        className={cn(
          "absolute inset-y-0 left-0 -z-10",
          holding
            ? "transition-[width] ease-linear"
            : "w-0 transition-[width] duration-200 ease-out",
        )}
        style={{
          width: holding ? "100%" : undefined,
          transitionDuration: holding ? `${duration}s` : undefined,
          background: color,
        }}
      />
      <span className="relative flex items-center justify-center gap-2">
        {confirmed ? (
          <>
            <Check className="size-4" />
            {confirmLabel ?? "Confirmed"}
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}
