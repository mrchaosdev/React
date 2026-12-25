import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

/** A labelled copy button whose width does not change when it confirms. */
export function CopyButton({
  text,
  label,
  primary = false,
  disabled,
  className,
}: {
  text: string;
  label: string;
  primary?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => copy(text)}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-3 text-[13px] font-medium transition-[background-color,transform] duration-[var(--dur-fast)] active:scale-[0.97] disabled:opacity-50",
        primary
          ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
          : "border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-2)]",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      <span className="grid" aria-live="polite">
        <span className={cn("col-start-1 row-start-1", copied && "invisible")}>{label}</span>
        <span className={cn("col-start-1 row-start-1", !copied && "invisible")}>
          {copied ? "Copied" : null}
        </span>
      </span>
    </button>
  );
}
