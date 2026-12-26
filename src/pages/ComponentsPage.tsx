import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { counts } from "@/registry/components";
import { categories } from "@/registry/categories";
import { ComponentCard } from "@/components/site/ComponentCard";
import {
  SORTS,
  filterEntries,
  groupEntries,
  readFilters,
  usedEngines,
  usedLevels,
  type FilterKey,
} from "@/components/site/gallery/filters";

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3";
const FIELD =
  "h-9 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[13px] text-[var(--foreground)]";

export default function ComponentsPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const { category, engine, cost, sort } = filters;

  // The input keeps its own copy: router updates are transitions, and a
  // controlled value that lags behind would move the caret.
  const [query, setQuery] = useState(filters.q);
  const written = useRef(filters.q);
  useEffect(() => {
    if (filters.q !== written.current) {
      written.current = filters.q;
      setQuery(filters.q);
    }
  }, [filters.q]);

  const update = (patch: Partial<Record<FilterKey, string>>) => {
    if (patch.q !== undefined) {
      written.current = patch.q;
      setQuery(patch.q);
    }
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(patch)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  };
  const clearAll = () => update({ q: "", category: "", engine: "", cost: "" });

  const active = { ...filters, q: query };
  // Category counts ignore the category filter, so each tab says what it would show.
  const pool = useMemo(
    () => filterEntries({ q: query, engine, cost, category: undefined }),
    [query, engine, cost],
  );
  const results = category
    ? pool.filter((entry) => entry.meta.category === category.id)
    : pool;
  const groups = groupEntries(results, sort, Boolean(query.trim()));

  const applied = [
    active.q && { key: "q" as const, label: `“${active.q}”` },
    category && { key: "category" as const, label: category.label },
    engine && { key: "engine" as const, label: `Engine: ${engine}` },
    cost && { key: "cost" as const, label: `Cost: ${cost}` },
  ].filter((item) => !!item);

  return (
    <div className="pt-4 pb-10 lg:pt-5">
      <header className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {category ? category.label : "Components"}
        </h1>
        <p aria-live="polite" className="text-[13px] text-[var(--muted)] tabular-nums">
          {results.length === counts.total
            ? `${counts.total} live previews. Open one to copy its source.`
            : `${results.length} of ${counts.total} components`}
        </p>
      </header>

      <div role="search" className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-[1_1_16rem]">
          <span className="sr-only">Search components</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            name="q"
            autoComplete="off"
            value={query}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="What do you need? Try “hover button”"
            className={cn(FIELD, "w-full pl-9")}
          />
        </label>
        <Select
          label="Engine"
          value={engine ?? ""}
          onChange={(value) => update({ engine: value })}
          options={[["", "Any"], ...usedEngines.map((item) => [item, item] as const)]}
        />
        <Select
          label="Cost"
          value={cost ?? ""}
          onChange={(value) => update({ cost: value })}
          options={[["", "Any"], ...usedLevels.map((item) => [item, item] as const)]}
        />
        <Select
          label="Sort"
          value={sort}
          onChange={(value) => update({ sort: value === "category" ? "" : value })}
          options={SORTS}
        />
      </div>

      <div
        role="group"
        aria-label="Category"
        className="no-scrollbar -mx-1 mt-1 mb-2 flex gap-0.5 overflow-x-auto p-1"
      >
        <Tab pressed={!category} onClick={() => update({ category: "" })} count={pool.length}>
          All
        </Tab>
        {categories
          .filter((item) => counts.byCategory[item.id])
          .map((item) => (
            <Tab
              key={item.id}
              pressed={category?.id === item.id}
              onClick={() => update({ category: category?.id === item.id ? "" : item.id })}
              count={pool.filter((entry) => entry.meta.category === item.id).length}
            >
              {item.label}
            </Tab>
          ))}
      </div>

      {applied.length ? (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {applied.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => update({ [item.key]: "" })}
              aria-label={`Remove filter ${item.label}`}
              className="flex max-w-full items-center gap-1.5 rounded-[6px] bg-[var(--surface-3)] py-1 pr-1.5 pl-2.5 text-xs"
            >
              <span className="truncate">{item.label}</span>
              <X className="size-3 shrink-0" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="rounded-[6px] px-2 py-1 text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
          >
            Clear all
          </button>
        </div>
      ) : null}

      {results.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] px-5 py-14">
          <h2 className="font-display text-xl font-semibold tracking-tight break-words">
            No component matches {applied.map((item) => item.label).join(" + ")}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {category && pool.length
              ? `${pool.length} match in other categories.`
              : "Try a shorter word, or drop a filter."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {category && pool.length ? (
              <button type="button" onClick={() => update({ category: "" })} className={FIELD}>
                Search all categories
              </button>
            ) : null}
            <button type="button" onClick={clearAll} className={FIELD}>
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.id} aria-label={group.label}>
              {/* A single category is already named by the page title. */}
              <h2
                className={cn(
                  "mb-2 font-display text-base font-semibold tracking-tight",
                  (category || sort !== "category") && "sr-only",
                )}
              >
                {group.label}
              </h2>
              <div className={GRID}>
                {group.entries.map((entry) => (
                  <ComponentCard key={entry.meta.id} entry={entry} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <label className="flex flex-[1_0_auto] items-center gap-1.5 text-xs text-[var(--muted)] sm:flex-none">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(FIELD, "w-full min-w-0")}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Tab({
  pressed,
  onClick,
  count,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[13px] transition-colors duration-[var(--dur-fast)]",
        pressed
          ? "bg-[var(--foreground)] text-[var(--background)]"
          : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
      )}
    >
      {children} <span className="text-[11px] tabular-nums">{count}</span>
    </button>
  );
}
