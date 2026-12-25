import { Link } from "react-router-dom";
import { CardPreview } from "./gallery/CardPreview";
import type { RegistryEntry } from "@/types/registry";

/**
 * A live preview with a one-line caption: the name, plus the one fact that
 * helps choose. The title link stretches over the whole card; the preview is
 * inert, so no control ever nests inside a link.
 */
export function ComponentCard({ entry }: { entry: RegistryEntry }) {
  const { id, name, engine, performance, status } = entry.meta;
  const fact =
    status !== "stable"
      ? status
      : performance === "heavy"
        ? "heavy"
        : engine;

  return (
    <article
      data-card={id}
      className="group relative min-w-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--muted)] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[var(--ring)]"
    >
      <CardPreview entry={entry} />

      <div className="flex items-baseline justify-between gap-3 px-3 py-2">
        <h3 className="min-w-0 truncate text-[13px] font-medium">
          <Link
            to={`/components/${id}`}
            className="outline-none after:absolute after:inset-0 after:z-10"
          >
            {name}
          </Link>
        </h3>
        <span className="shrink-0 text-xs text-[var(--muted)]">{fact}</span>
      </div>
    </article>
  );
}
