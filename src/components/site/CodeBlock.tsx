import { useMemo } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { highlight } from "@/lib/highlight";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export type CodeBlockProps = {
  code: string;
  lang?: string;
  filename?: string;
  className?: string;
  maxHeight?: number | string;
};

export function CodeBlock({
  code,
  lang = "tsx",
  filename,
  className,
  maxHeight = 520,
}: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();
  const html = useMemo(() => highlight(code, lang), [code, lang]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-3 py-1.5">
        <span className="min-w-0 truncate font-mono text-xs text-[var(--muted)]">
          {filename ?? lang}
        </span>
        <button
          type="button"
          onClick={() => copy(code)}
          aria-label={`Copy ${filename ?? "code"}`}
          className="flex w-[5.5rem] shrink-0 items-center justify-center gap-1.5 rounded-[6px] py-1 text-xs text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <div
        className="overflow-auto overscroll-x-contain"
        style={{ maxHeight }}
        tabIndex={0}
        role="region"
        aria-label={filename ?? "Code"}
      >
        <pre className="p-4 font-mono text-[12.5px] leading-relaxed">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </div>
  );
}
