import {
  Suspense,
  lazy,
  useEffect,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { cn } from "@/lib/cn";
import type { RegistryEntry } from "@/types/registry";
import { PreviewBoundary } from "./PreviewBoundary";
import { usePreviewLifecycle } from "./usePreviewLifecycle";

/** Demos are laid out at this size, then scaled down to the card. */
const STAGE_WIDTH = 480;
const STAGE_HEIGHT = 300;

// One lazy wrapper per entry, so a remount after scrolling back is instant.
const cache = new Map<string, LazyExoticComponent<ComponentType>>();

function lazyPreview(entry: RegistryEntry) {
  let preview = cache.get(entry.meta.id);
  if (!preview) {
    const load = entry.loadCard ?? entry.loadDemo;
    preview = lazy(async () => ({ default: await load() }));
    cache.set(entry.meta.id, preview);
  }
  return preview;
}

/**
 * A live, non-interactive thumbnail. `inert` keeps the demo's own buttons and
 * links out of the tab order and the accessibility tree.
 */
export function CardPreview({ entry }: { entry: RegistryEntry }) {
  const { ref, mounted, onScreen } = usePreviewLifecycle<HTMLDivElement>();
  const Preview = mounted ? lazyPreview(entry) : null;

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      box.style.setProperty(
        "--preview-scale",
        String(box.clientWidth / STAGE_WIDTH),
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [ref]);

  return (
    <div
      ref={ref}
      inert
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--surface-2)]",
        !onScreen && "[&_*]:![animation-play-state:paused]",
      )}
    >
      <div
        className="@container absolute top-0 left-0 grid origin-top-left grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: "scale(var(--preview-scale, 0.65))",
          contain: "layout paint",
        }}
      >
        {Preview ? (
          <PreviewBoundary>
            <Suspense fallback={null}>
              {/* Card variants are drawn for the stage; demos get gutters. */}
              <div
                className={cn(
                  "flex w-full min-w-0 justify-center",
                  !entry.loadCard && "px-3",
                )}
              >
                <Preview />
              </div>
            </Suspense>
          </PreviewBoundary>
        ) : null}
      </div>
    </div>
  );
}
