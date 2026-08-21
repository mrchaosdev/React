import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { registry } from "@/registry/components";
import { sections } from "@/registry/sections";
import { templates } from "@/registry/templates";
import { playgrounds } from "@/registry/playground";
import { categoryById } from "@/registry/categories";

type Item = { id: string; label: string; hint: string; path: string };

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (path: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(
    () => [
      ...registry.map((entry) => ({
        id: `c-${entry.meta.id}`,
        label: entry.meta.name,
        hint: categoryById.get(entry.meta.category)?.label ?? entry.meta.category,
        path: `/components/${entry.meta.id}`,
      })),
      ...sections.map((section) => ({
        id: `s-${section.id}`,
        label: section.name,
        hint: `Section · ${section.group}`,
        path: `/sections/${section.id}`,
      })),
      ...templates.map((template) => ({
        id: `t-${template.id}`,
        label: template.name,
        hint: "Template",
        path: `/templates/${template.id}`,
      })),
      ...playgrounds.map((config) => ({
        id: `p-${config.id}`,
        label: config.name,
        hint: `Playground · ${config.category}`,
        path: `/playground/${config.id}`,
      })),
    ],
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.hint.toLowerCase().includes(q),
      )
      .slice(0, 20);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((i) => Math.min(i + 1, results.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        onSelect(results[active].path);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active, onClose, onSelect]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal
            aria-label="Search Chaos UI"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
              <Search className="size-4 shrink-0 text-[var(--muted)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                placeholder="Search components, sections, templates…"
                className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
              />
              <kbd className="hidden rounded bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] sm:block">
                esc
              </kbd>
            </div>

            <div className="no-scrollbar max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[var(--muted)]">
                  Nothing matches “{query}”.
                </p>
              ) : (
                results.map((item, index) => (
                  <button
                    key={item.id}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => onSelect(item.path)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 text-left transition-colors",
                      index === active
                        ? "bg-[var(--surface-2)]"
                        : "hover:bg-[var(--surface-2)]",
                    )}
                  >
                    <span className="text-sm">{item.label}</span>
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                        {item.hint}
                      </span>
                      {index === active ? (
                        <CornerDownLeft className="size-3 text-[var(--muted)]" />
                      ) : null}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
