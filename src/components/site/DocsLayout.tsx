import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { PanelLeft, X } from "lucide-react";
import { DocsSidebar } from "./DocsSidebar";
import { RouteFallback } from "./RouteFallback";
import { navMeta, type NavKind } from "@/registry/navigation";

/**
 * Two-column docs shell: a persistent sidebar that survives route changes and
 * keeps its scroll position, plus the page content.
 *
 * Below lg the sidebar becomes a drawer, opened from a sticky bar so the
 * tree is never more than one tap away.
 */
export function DocsLayout({ kind }: { kind: NavKind }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const meta = navMeta[kind];

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] px-5 sm:px-6">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 py-8 pr-6 lg:block xl:w-64">
        <DocsSidebar kind={kind} />
      </aside>

      <div className="min-w-0 flex-1 lg:border-l lg:border-[var(--border)] lg:pl-8">
        <div className="sticky top-16 z-30 -mx-5 mb-2 border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_88%,transparent)] px-5 py-2.5 backdrop-blur-xl lg:hidden">
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)]"
          >
            <PanelLeft className="size-3.5" />
            Browse {meta.title.toLowerCase()}
          </button>
        </div>

        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[70] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-[var(--border)] bg-[var(--background)] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold">{meta.title}</span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="grid size-8 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-2)]"
                >
                  <X className="size-4" />
                </button>
              </div>
              <DocsSidebar
                kind={kind}
                onNavigate={() => setOpen(false)}
                className="flex-1"
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
