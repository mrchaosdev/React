import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronRight, LayoutGrid, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { navFor, navMeta, type NavKind } from "@/registry/navigation";

const STATUS_DOT: Record<string, string> = {
  stable: "bg-emerald-400/70",
  experimental: "bg-amber-400/80",
  lab: "bg-[var(--secondary)]",
  draft: "bg-[var(--muted)]",
  deprecated: "bg-rose-400/80",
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

  const query = filter.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!query) return groups;
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.label.toLowerCase().includes(query) ||
            item.search.includes(query),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, query]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <nav className={cn("flex h-full flex-col", className)} aria-label={meta.title}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[var(--muted)]" />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder={meta.placeholder}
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

      {meta.overview ? (
        <NavLink
          to={meta.overview}
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "mt-3 flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs transition-colors",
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
          <span className="font-mono text-[10px]">{total}</span>
        </NavLink>
      ) : (
        <p className="mt-3 flex items-center justify-between gap-2 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)] uppercase">
          {meta.title}
          <span className="normal-case">{total}</span>
        </p>
      )}

      <div className="no-scrollbar mt-4 flex-1 space-y-5 overflow-y-auto pb-10">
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
                className="group flex w-full items-center justify-between gap-2 px-2.5 py-1"
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[var(--muted)] uppercase">
                  <ChevronRight
                    className={cn(
                      "size-3 transition-transform duration-200",
                      !isCollapsed && "rotate-90",
                    )}
                  />
                  {group.label}
                </span>
                <span className="font-mono text-[10px] text-[var(--muted)]">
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
                            "-ml-px flex items-center justify-between gap-2 border-l py-1.5 pr-2 pl-4 text-[13px] transition-colors",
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
