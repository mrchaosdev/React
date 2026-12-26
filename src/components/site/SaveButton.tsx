import { Bookmark } from "lucide-react";
import { cn } from "@/lib/cn";
import { saved, toggleSaved } from "@/lib/stored-list";

/** Adds a page to the visitor's own list. `quiet` is the small one that sits on a card. */
export function SaveButton({ id, name, quiet = false, className }: { id: string; name: string; quiet?: boolean; className?: string }) {
  const on = saved.use().includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Save ${name}`}
      onClick={() => toggleSaved(id)}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] text-[13px] font-medium transition-[background-color,color,transform,opacity] duration-[var(--dur-fast)] active:scale-[0.94]",
        quiet
          ? "size-9 bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--foreground)] aria-pressed:text-[var(--foreground)]"
          : "h-9 border border-[var(--border-strong)] bg-[var(--surface)] px-3 hover:bg-[var(--surface-2)]",
        className,
      )}
    >
      <Bookmark aria-hidden className={cn("size-3.5 transition-[fill]", on && "fill-[var(--primary)] stroke-[var(--primary-text)]")} />
      {quiet ? null : (
        <span className="grid" aria-hidden>
          <span className={cn("col-start-1 row-start-1", on && "invisible")}>Save</span>
          <span className={cn("col-start-1 row-start-1", !on && "invisible")}>Saved</span>
        </span>
      )}
    </button>
  );
}
