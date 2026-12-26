import { Suspense, lazy, useMemo, type ComponentType } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import type { RegistryEntry } from "@/types/registry";

/**
 * A component running at full size. Unlike ComponentCard the preview is
 * interactive, so only the caption is a link.
 */
export function LiveTile({
  entry,
  hint,
  className,
}: {
  entry: RegistryEntry;
  hint: string;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, margin: "200px" });
  const Demo = useMemo<ComponentType>(
    () => lazy(async () => ({ default: await entry.loadDemo() })),
    [entry],
  );

  return (
    <figure
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]",
        className,
      )}
    >
      <div
        ref={ref}
        className="relative flex min-h-64 flex-1 items-center overflow-x-auto overflow-y-hidden p-4 sm:p-6"
      >
        {/* m-auto centres the demo and still lets wide ones scroll from the left */}
        <div className="m-auto w-full min-w-0 [&>*]:mx-auto">
          {inView ? (
            <Suspense fallback={null}>
              <Demo />
            </Suspense>
          ) : null}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[var(--border)] px-5 py-3">
        <Link
          to={`/components/${entry.meta.id}`}
          className="text-sm font-semibold underline-offset-4 hover:underline"
        >
          {entry.meta.name}
          <span className="sr-only"> source and props</span>
        </Link>
        <span className="text-xs text-[var(--muted)]">
          {hint}
        </span>
      </figcaption>
    </figure>
  );
}
