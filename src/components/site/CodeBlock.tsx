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
        "overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2">
        <span className="font-mono text-[11px] text-[var(--muted)]">
          {filename ?? lang}
        </span>
        <button
          onClick={() => copy(code)}
          className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 font-mono text-[11px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
        >
          {copied ? (
            <>
              <Check className="size-3" /> copied
            </>
          ) : (
            <>
              <Copy className="size-3" /> copy
            </>
          )}
        </button>
      </div>
      <div className="no-scrollbar overflow-auto" style={{ maxHeight }}>
        <pre className="p-4 font-mono text-[12.5px] leading-relaxed">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </div>
  );
}
