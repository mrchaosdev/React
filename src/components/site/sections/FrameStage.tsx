import { useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";

export const FRAME_READY = "chaos-ui:frame-ready";

/** Follow the embedding page's theme, live. Same origin only. */
function useParentTheme() {
  useEffect(() => {
    if (window.parent === window) return;
    let source: HTMLElement;
    try {
      source = window.parent.document.documentElement;
    } catch {
      return;
    }
    const target = document.documentElement;
    const sync = () => {
      target.className = source.className;
      target.style.colorScheme = source.style.colorScheme;
      const preset = source.getAttribute("data-preset");
      if (preset) target.setAttribute("data-preset", preset);
      else target.removeAttribute("data-preset");
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(source, { attributes: true, attributeFilter: ["class", "data-preset", "style"] });
    return () => observer.disconnect();
  }, []);
}

export type FrameStageProps = {
  load: () => Promise<ComponentType>;
  /** Vertically centre short sections, for thumbnails. */
  centered?: boolean;
  /** Add page filler under navigation so it has something to scroll over. */
  filler?: boolean;
};

/**
 * The bare page inside a preview iframe. Once the section has rendered it
 * tells the embedding page how tall it is.
 */
export function FrameStage({ load, centered, filler }: FrameStageProps) {
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  useParentTheme();

  useEffect(() => {
    let alive = true;
    load().then((component) => {
      if (alive) setDemo(() => component);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  useEffect(() => {
    if (!Demo || window.parent === window) return;
    let alive = true;
    // fonts first: the display face changes how headlines wrap
    void document.fonts.ready.then(() => {
      if (!alive || !mainRef.current) return;
      window.parent.postMessage(
        { type: FRAME_READY, height: Math.ceil(mainRef.current.getBoundingClientRect().height) },
        window.location.origin,
      );
    });
    return () => {
      alive = false;
    };
  }, [Demo]);

  // demo links point nowhere; following one would navigate the preview away
  const stopLinks = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("a[href]")) event.preventDefault();
  };

  return (
    <div className="flex min-h-screen flex-col" onClickCapture={stopLinks}>
      <main ref={mainRef} className={centered && !filler ? "my-auto" : undefined}>
        {Demo ? <Demo /> : null}
        {filler ? (
          <div aria-hidden className="mx-auto max-w-3xl space-y-4 px-5 pt-32 pb-[100vh]">
            {[90, 70, 80, 55, 85, 65].map((width) => (
              <div key={width} className="h-4 rounded bg-[var(--surface-2)]" style={{ width: `${width}%` }} />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}
