import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { registry, counts } from "@/registry/components";
import { categoryById, engines, performanceLevels } from "@/registry/categories";
import { ComponentCard } from "@/components/site/ComponentCard";
import type { Engine, PerformanceLevel } from "@/types/component";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
        active
          ? "border-[var(--primary)] bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] text-[var(--primary)]"
          : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]",
      )}
    >
      {children}
    </button>
  );
}

export default function ComponentsPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [engine, setEngine] = useState<Engine | null>(null);
  const [perf, setPerf] = useState<PerformanceLevel | null>(null);

  const categoryId = params.get("category");
  const category = categoryId ? categoryById.get(categoryId as never) : undefined;

  const clearCategory = () => {
    const next = new URLSearchParams(params);
    next.delete("category");
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registry.filter((entry) => {
      const meta = entry.meta;
      if (categoryId && meta.category !== categoryId) return false;
      if (engine && meta.engine !== engine) return false;
      if (perf && meta.performance !== perf) return false;
      if (!q) return true;
      return (
        meta.name.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q) ||
        meta.tags.some((tag) => tag.includes(q))
      );
    });
  }, [query, categoryId, engine, perf]);

  const dirty = Boolean(engine || perf || query);

  return (
    <div className="py-8 sm:py-10">
      <header className="mb-8">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
          {category ? "Category" : "Library"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {category ? category.label : "Components"}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          {category
            ? category.description
            : `${counts.total} entries, each with a live preview, typed props and the real production source. Pick a category on the left or filter below.`}
        </p>
        {category ? (
          <button
            onClick={clearCategory}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <X className="size-3" />
            Clear category
          </button>
        ) : null}
      </header>

      <div className="mb-6 space-y-3">
        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3">
          <Search className="size-4 shrink-0 text-[var(--muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, description or tag…"
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
          />
          {dirty ? (
            <button
              onClick={() => {
                setQuery("");
                setEngine(null);
                setPerf(null);
              }}
              className="flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-1 font-mono text-[11px] text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <X className="size-3" /> reset
            </button>
          ) : null}
        </div>

        <div className="no-scrollbar flex flex-wrap gap-2 pb-1 sm:flex-nowrap sm:overflow-x-auto">
          {engines
            .filter((item) => registry.some((entry) => entry.meta.engine === item))
            .map((item) => (
              <Chip
                key={item}
                active={engine === item}
                onClick={() => setEngine(engine === item ? null : item)}
              >
                {item}
              </Chip>
            ))}
          <span className="mx-1 w-px shrink-0 bg-[var(--border)]" />
          {performanceLevels.map((level) => (
            <Chip
              key={level}
              active={perf === level}
              onClick={() => setPerf(perf === level ? null : level)}
            >
              {level}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mb-4 font-mono text-[11px] text-[var(--muted)]">
        {results.length} shown
      </p>

      {results.length === 0 ? (
        <p className="py-24 text-center text-sm text-[var(--muted)]">
          Nothing matches those filters yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((entry) => (
            <ComponentCard key={entry.meta.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
