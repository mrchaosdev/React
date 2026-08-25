import { Suspense, lazy, useMemo, useRef, useState, type ComponentType } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import { MetaChips } from "./MetaChips";
import type { RegistryEntry } from "@/types/registry";

/**
 * Gallery card with a live preview.
 *
 * The demo module is only imported once the card is near the viewport —
 * a gallery of 40 canvas effects must not load 40 modules up front.
 */
export function ComponentCard({ entry }: { entry: RegistryEntry }) {
  const { ref, inView } = useInView<HTMLAnchorElement>({
    once: true,
    margin: "200px",
  });
  const [hovered, setHovered] = useState(false);
  const loaded = useRef(false);
  if (inView) loaded.current = true;

  const Demo = useMemo<ComponentType | null>(() => {
    if (!loaded.current) return null;
    return lazy(async () => ({ default: await entry.loadDemo() }));
  }, [entry, loaded.current]);

  return (
    <Link
      ref={ref}
      to={`/components/${entry.meta.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--surface)_92%,transparent),color-mix(in_oklab,var(--surface-2)_78%,transparent))] shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_7%,transparent)_inset]",
        "transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:border-[var(--border-strong)] hover:shadow-[0_24px_70px_-34px_var(--primary)]",
      )}
    >
      <div className="@container relative grid h-56 place-items-center overflow-hidden border-b border-[var(--border)] bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_58%),var(--surface-2)] p-5 before:absolute before:inset-0 before:bg-[linear-gradient(120deg,transparent,color-mix(in_oklab,var(--foreground)_6%,transparent),transparent)] before:opacity-0 before:transition-opacity before:duration-300 group-hover:before:opacity-100">
        <div
          className={cn(
            "pointer-events-none w-full origin-center scale-90 transition-opacity duration-500",
            hovered ? "opacity-100" : "opacity-90",
          )}
        >
          {Demo ? (
            <Suspense fallback={null}>
              <Demo />
            </Suspense>
          ) : (
            <div className="h-24 animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface-3)]" />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold tracking-tight">
            {entry.meta.name}
          </h3>
          <ArrowUpRight className="size-4 shrink-0 text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--primary)]" />
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
          {entry.meta.description}
        </p>
        <MetaChips meta={entry.meta} compact className="mt-auto pt-2" />
      </div>
    </Link>
  );
}
