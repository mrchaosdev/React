import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/** Floating "back to gallery" pill shown over a full-page template preview. */
export function TemplateChrome({ name }: { name: string }) {
  return (
    <div className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2">
      <Link
        to="/templates"
        className="flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[color-mix(in_oklab,var(--surface)_85%,transparent)] py-2 pr-4 pl-3 text-xs backdrop-blur-xl transition-colors hover:border-[var(--primary)]"
      >
        <ArrowLeft className="size-3.5" />
        <span className="text-[var(--muted)]">Template preview ·</span>
        <span className="font-medium">{name}</span>
      </Link>
    </div>
  );
}
