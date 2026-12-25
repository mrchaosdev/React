import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { registry } from "@/registry/components";
import { sections } from "@/registry/sections";
import { templates } from "@/registry/templates";
import { playgrounds } from "@/registry/playground";
import { categoryById } from "@/registry/categories";

const GROUPS = ["Components", "Sections", "Templates", "Playground"] as const;

type Item = {
  id: string;
  group: (typeof GROUPS)[number];
  label: string;
  hint: string;
  keywords: string;
  path: string;
};

function buildItems(): Item[] {
  return [
    ...registry.map(({ meta }) => ({
      id: `c-${meta.id}`,
      group: "Components" as const,
      label: meta.name,
      hint: categoryById.get(meta.category)?.label ?? meta.category,
      keywords: meta.tags.join(" "),
      path: `/components/${meta.id}`,
    })),
    ...sections.map((section) => ({
      id: `s-${section.id}`,
      group: "Sections" as const,
      label: section.name,
      hint: section.group,
      keywords: section.tags.join(" "),
      path: `/sections/${section.id}`,
    })),
    ...templates.map((template) => ({
      id: `t-${template.id}`,
      group: "Templates" as const,
      label: template.name,
      hint: `${template.sections.length} sections`,
      keywords: template.stack.join(" "),
      path: `/templates/${template.id}`,
    })),
    ...playgrounds.map((config) => ({
      id: `p-${config.id}`,
      group: "Playground" as const,
      label: config.name,
      hint: config.category,
      keywords: "",
      path: `/playground/${config.id}`,
    })),
  ];
}

/** Lower is better; -1 means no match. */
function score(item: Item, query: string) {
  const label = item.label.toLowerCase();
  if (label.startsWith(query)) return 0;
  if (label.includes(query)) return 1;
  const rest = `${item.group} ${item.hint} ${item.keywords}`.toLowerCase();
  return rest.includes(query) ? 2 : -1;
}

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (path: string) => void;
};

/** Opens instantly on purpose: it is a keyboard action used many times a day. */
export function CommandPalette(props: Props) {
  return props.open ? <Palette {...props} /> : null;
}

function Palette({ onClose, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const items = useMemo(buildItems, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUPS.flatMap((group) => {
      const inGroup = items.filter((item) => item.group === group);
      if (!q) return inGroup.slice(0, 4);
      return inGroup
        .map((item) => ({ item, rank: score(item, q) }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 8)
        .map(({ item }) => item);
    });
  }, [items, query]);

  // focus the input, lock page scroll, and give focus back on close
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = results.length - 1;
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "Tab") {
      // the input is the only tab stop, so focus stays in the dialog
      event.preventDefault();
      inputRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i >= last ? 0 : i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i <= 0 ? Math.max(last, 0) : i - 1));
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      onSelect(results[active].path);
    }
  };

  const activeId = results[active] ? `${listId}-${results[active].id}` : undefined;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[10vh]"
      onKeyDown={onKeyDown}
    >
      <div aria-hidden className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the library"
        className="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-md)]"
        // clicks inside must not move focus off the input
        onMouseDown={(event) => {
          if (event.target !== inputRef.current) event.preventDefault();
        }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 focus-within:border-[var(--primary)]">
          <Search aria-hidden className="size-4 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-label="Search components, sections and templates"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Search components, sections, templates…"
            className="h-14 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-[var(--muted)] focus-visible:outline-none sm:text-sm"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={onClose}
            aria-label="Close search"
            className="rounded bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]"
          >
            esc
          </button>
        </div>

        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-[56vh] overflow-y-auto overscroll-contain p-2"
        >
          {GROUPS.map((group) => {
            const inGroup = results.filter((item) => item.group === group);
            if (!inGroup.length) return null;
            return (
              <div key={group} role="group" aria-label={group}>
                <p aria-hidden className="px-3 pt-3 pb-1 text-xs font-medium text-[var(--muted)]">
                  {group}
                </p>
                {inGroup.map((item) => {
                  const index = results.indexOf(item);
                  const selected = index === active;
                  return (
                    <div
                      key={item.id}
                      id={`${listId}-${item.id}`}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => setActive(index)}
                      onClick={() => onSelect(item.path)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm",
                        selected && "bg-[var(--surface-3)]",
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-[var(--muted)] capitalize">
                        {item.hint}
                        <CornerDownLeft
                          aria-hidden
                          className={cn("size-3", !selected && "invisible")}
                        />
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        <p role="status" className={cn("px-5 py-8 text-center text-sm text-[var(--muted)]", results.length && "sr-only")}>
          {results.length ? `${results.length} results` : `Nothing matches “${query}”.`}
        </p>
      </div>
    </div>
  );
}
