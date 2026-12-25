import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, Palette } from "lucide-react";
import { themePresets } from "@/config/site";
import type { ThemePreset } from "@/types/theme";

/** Menu button for the theme presets: arrows, Home/End, Escape, outside click. */
export function PresetMenu({
  preset,
  onChange,
}: {
  preset: ThemePreset;
  onChange: (preset: ThemePreset) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const items = () =>
    [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    items()
      .find((item) => item.getAttribute("aria-checked") === "true")
      ?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const move = (next: number) => {
      event.preventDefault();
      list[(next + list.length) % list.length]?.focus();
    };
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") move(index + 1);
    else if (event.key === "ArrowUp") move(index - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(-1);
    else if (event.key === "Tab") setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Theme preset"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="grid size-9 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
      >
        <Palette aria-hidden className="size-4" />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label="Theme preset"
          className="absolute right-0 mt-2 w-44 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--shadow-md)]"
        >
          {themePresets.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={preset === item.id}
              tabIndex={-1}
              onClick={() => {
                onChange(item.id as ThemePreset);
                close();
              }}
              className="flex w-full items-center justify-between rounded-[6px] px-2.5 py-2 text-left text-xs text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] focus-visible:bg-[var(--surface-2)] focus-visible:-outline-offset-2 aria-checked:text-[var(--foreground)]"
            >
              {item.label}
              {preset === item.id ? <Check aria-hidden className="size-3.5" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
