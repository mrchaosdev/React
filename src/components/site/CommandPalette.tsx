import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CornerDownLeft, Dices, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { recent } from "@/lib/stored-list";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { catalogue, catalogueByKey, search, type CatalogueItem } from "@/registry/catalogue";
import { ItemPreview } from "./ItemPreview";
import { SaveButton } from "./SaveButton";

type Row = CatalogueItem & { group: string };

const LABELS = { components: "Components", sections: "Sections", templates: "Templates", playground: "Playground" };
const IDEAS = ["text effect", "loading", "pricing", "3d", "form", "drag", "starry background", "portfolio"];
const START = ["components/glow-border", "sections/hero-workbench", "templates/halfspeed", "components/kanban-board", "components/point-morph"];

/** Grouped by kind, and the kind with the best match goes first. */
function rowsFor(query: string, opened: string[]): { rows: Row[]; close: boolean } {
  if (!query.trim()) {
    const last = opened.flatMap((key) => catalogueByKey.get(key) ?? []);
    const rest = START.filter((key) => !opened.includes(key)).flatMap((key) => catalogueByKey.get(key) ?? []);
    return { close: false, rows: [...last.map((item) => ({ ...item, group: "Opened lately" })), ...rest.map((item) => ({ ...item, group: "Good places to start" }))] };
  }
  const { hits, close } = search(query);
  const kinds = [...new Set(hits.map((item) => item.kind))].sort((x, y) => Number(x === "playground") - Number(y === "playground"));
  return { close, rows: kinds.flatMap((kind) => hits.filter((item) => item.kind === kind).slice(0, 8).map((item) => ({ ...item, group: LABELS[kind] }))) };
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
  const opened = recent.use();
  const wide = useMediaQuery("(min-width: 900px)");
  const { rows: results, close } = useMemo(() => rowsFor(query, opened), [query, opened]);
  const groups = [...new Set(results.map((item) => item.group))];
  // the preview follows a moment later, so holding an arrow key stays quick
  const shown = useDeferredValue(results[active]);
  const surprise = () => {
    const pool = catalogue.filter((item) => item.kind !== "playground");
    onSelect(`/${pool[Math.floor(Math.random() * pool.length)].key}`);
  };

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
      // keep focus inside: the box, then whatever buttons are showing
      const stops = [...(event.currentTarget.querySelectorAll<HTMLElement>("input, button:not([tabindex='-1'])") ?? [])].filter((node) => !node.closest("[inert]"));
      const next = stops[(stops.indexOf(document.activeElement as HTMLElement) + (event.shiftKey ? -1 : 1) + stops.length) % stops.length];
      event.preventDefault();
      next?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i >= last ? 0 : i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i <= 0 ? Math.max(last, 0) : i - 1));
    } else if (event.key === "Enter" && event.target === inputRef.current && results[active]) {
      event.preventDefault();
      onSelect(`/${results[active].key}`);
    }
  };

  const activeId = results[active] ? `${listId}-${results[active].key}` : undefined;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[8vh]"
      onKeyDown={onKeyDown}
    >
      <div aria-hidden className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the library"
        className="relative flex max-h-[84vh] w-full max-w-xl flex-col overflow-hidden min-[900px]:max-w-4xl rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-md)]"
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
            placeholder="Try “sticky cards”, “bang gia” or a typo"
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

        <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[var(--border)] px-3 py-2 text-xs">
          <button type="button" onClick={surprise} className="flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[var(--surface-3)] px-2.5 py-1.5 font-medium">
            <Dices aria-hidden className="size-3.5" />
            Surprise me
          </button>
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => {
                setQuery(idea);
                setActive(0);
                inputRef.current?.focus();
              }}
              className="shrink-0 rounded-[6px] px-2 py-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
            >
              {idea}
            </button>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-[60vh] overflow-y-auto overscroll-contain p-2 min-[900px]:h-[60vh]"
        >
          {close ? <p className="px-3 pt-3 text-xs text-[var(--muted)]">Nothing has all of those words. These come closest.</p> : null}
          {groups.map((group) => {
            const inGroup = results.filter((item) => item.group === group);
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
                      key={item.key}
                      id={`${listId}-${item.key}`}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => setActive(index)}
                      onClick={() => onSelect(`/${item.key}`)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm",
                        selected && "bg-[var(--surface-3)]",
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-[var(--muted)]">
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
          {results.length ? null : (
            <p className="px-3 py-8 text-sm text-[var(--muted)]">Nothing like “{query}” here yet. Try one of the words above.</p>
          )}
        </div>
        {wide ? (
          <aside className="border-l border-[var(--border)] bg-[var(--surface-2)] p-4">
            {shown ? (
              <>
                <div key={shown.key} className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--background)]">
                  <ItemPreview item={shown} />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold tracking-tight">{shown.name}</h2>
                  {shown.kind === "playground" ? null : <SaveButton id={shown.key} name={shown.name} />}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{shown.description}</p>
              </>
            ) : null}
          </aside>
        ) : null}
        </div>
        <p role="status" className="sr-only">
          {results.length ? `${results.length} results` : `Nothing matches “${query}”.`}
        </p>
      </div>
    </div>
  );
}
