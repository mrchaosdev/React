import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight, LayoutGrid, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { createSearch } from "@/lib/search";
import { navFor, navMeta, type NavKind } from "@/registry/navigation";

const STATUS_DOT: Record<string, string> = {
  stable: "bg-[var(--muted)]",
  experimental: "bg-[var(--accent)]",
  lab: "bg-[var(--secondary)]",
  draft: "bg-[var(--muted)]",
  deprecated: "bg-[var(--muted)]",
};

/**
 * Docs navigation: grouped, filterable, and it keeps its own scroll position
 * while the content area changes route.
 */
export function DocsSidebar({
  kind,
  onNavigate,
  className,
}: {
  kind: NavKind;
  onNavigate?: () => void;
  className?: string;
}) {
  const [filter, setFilter] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { pathname } = useLocation();
  const meta = navMeta[kind];
  const groups = useMemo(() => navFor(kind), [kind]);

  // The components overview has its own search; two boxes side by side
  // would leave the visitor guessing which one does what.
  const searchable = !(kind === "components" && pathname === "/components");
  const query = searchable ? filter.trim() : "";
  const search = useMemo(
    () => createSearch(groups.flatMap((group) => group.items), (item) => ({ name: item.label, labels: [], tags: [item.search], text: "" })),
    [groups],
  );
  const filtered = useMemo(() => {
    if (!query) return groups;
    const found = new Set(search(query).hits);
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => found.has(item)),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, query, search]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <nav className={cn("flex h-full flex-col", className)} aria-label={meta.title}>
      {searchable ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={meta.placeholder}
            aria-label={meta.placeholder}
            className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] pr-8 pl-9 text-xs outline-none placeholder:text-[var(--muted)] focus:border-[var(--border-strong)]"
          />
          {filter ? (
            <button
              onClick={() => setFilter("")}
              aria-label="Clear filter"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}

      {meta.overview ? (
        <NavLink
          to={meta.overview}
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-[13px] transition-colors",
              searchable && "mt-3",
              isActive && pathname === meta.overview
                ? "bg-[var(--surface-2)] text-[var(--foreground)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
            )
          }
        >
          <span className="flex items-center gap-2">
            <LayoutGrid className="size-3.5" />
            All {meta.title.toLowerCase()}
          </span>
          <span className="text-xs tabular-nums">{total}</span>
        </NavLink>
      ) : (
        <p className="mt-3 flex items-center justify-between gap-2 px-2 py-1 text-xs text-[var(--muted)]">
          {meta.title}
          <span className="tabular-nums">{total}</span>
        </p>
      )}

      <div className="no-scrollbar mt-3 flex-1 space-y-3 overflow-y-auto overscroll-contain pb-10">
        {filtered.length === 0 ? (
          <p className="px-2.5 py-6 text-xs text-[var(--muted)]">
            No match for “{filter}”.
          </p>
        ) : null}

        {filtered.map((group) => {
          const isCollapsed = !query && collapsed[group.id];
          return (
            <div key={group.id}>
              <button
                onClick={() =>
                  setCollapsed((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                }
                aria-expanded={!isCollapsed}
                className="group flex w-full items-center justify-between gap-2 px-2 py-1"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <ChevronRight
                    className={cn(
                      "size-3 transition-transform duration-200",
                      !isCollapsed && "rotate-90",
                    )}
                  />
                  {group.label}
                </span>
                <span className="text-xs text-[var(--muted)] tabular-nums">
                  {group.items.length}
                </span>
              </button>

              {isCollapsed ? null : (
                <ul className="mt-1 border-l border-[var(--border)] pl-0">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <NavLink
                        to={item.to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            "-ml-px flex items-center justify-between gap-2 border-l py-1 pr-2 pl-3.5 text-[13px] transition-colors",
                            isActive
                              ? "border-[var(--primary)] font-medium text-[var(--foreground)]"
                              : "border-transparent text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]",
                          )
                        }
                      >
                        <span className="truncate">{item.label}</span>
                        {item.status && item.status !== "stable" ? (
                          <span
                            aria-hidden
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              STATUS_DOT[item.status],
                            )}
                          />
                        ) : null}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
