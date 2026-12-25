import {
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { Monitor, RotateCcw, Smartphone, Tablet } from "lucide-react";
import { cn } from "@/lib/cn";
import { RouteFallback } from "./RouteFallback";
import { PreviewBoundary } from "./gallery/PreviewBoundary";

const WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
} as const;

type Device = keyof typeof WIDTHS;

export type PreviewFrameProps = {
  load: () => Promise<ComponentType>;
  className?: string;
  minHeight?: number;
  /** Show the device / replay toolbar. */
  toolbar?: boolean;
  padded?: boolean;
  toolbarExtra?: ReactNode;
};

/**
 * Renders a registry demo lazily, with a replay button (remount by key) and
 * a device width switcher. Nothing renders until the tab is opened.
 */
export function PreviewFrame({
  load,
  className,
  minHeight = 320,
  toolbar = true,
  padded = true,
  toolbarExtra,
}: PreviewFrameProps) {
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    load().then((component) => {
      if (alive) setDemo(() => component);
    });
    return () => {
      alive = false;
    };
  }, [load]);

  return (
    <div
      className="mx-auto w-full transition-[max-width] duration-300"
      style={{ maxWidth: WIDTHS[device] }}
    >
      <div
        className={cn(
          "overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)]",
          className,
        )}
      >
        {toolbar ? (
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-2 py-1">
            <div className="flex items-center gap-1 max-sm:invisible">
              {(
                [
                  ["desktop", Monitor],
                  ["tablet", Tablet],
                  ["mobile", Smartphone],
                ] as const
              ).map(([key, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={`Preview at ${key} width`}
                  aria-pressed={device === key}
                  title={key}
                  onClick={() => setDevice(key)}
                  className={cn(
                    "grid size-7 place-items-center rounded-[6px] transition-colors",
                    device === key
                      ? "bg-[var(--surface-3)] text-[var(--foreground)]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]",
                  )}
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {toolbarExtra}
              <button
                onClick={() => setNonce((n) => n + 1)}
                className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-xs text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <RotateCcw className="size-3" />
                Replay
              </button>
            </div>
          </div>
        ) : null}

        <div
          className={cn(
            "relative isolate flex items-center justify-center overflow-hidden",
            padded &&
              (device === "desktop" ? "p-3 sm:p-6" : "p-3"),
          )}
          // Registry demos may intentionally use `position: fixed` (navbars,
          // cursors, overlays). Layout containment turns this preview surface
          // into their containing block so they cannot escape into the site UI.
          style={{ minHeight, contain: "layout paint" }}
        >
          <div className="@container w-full min-w-0">
            <PreviewBoundary key={nonce}>
            <Suspense fallback={<RouteFallback label="preview" />}>
              {Demo ? (
                <div key={nonce} className="flex w-full justify-center">
                  <Demo />
                </div>
              ) : (
                <RouteFallback label="preview" />
              )}
            </Suspense>
            </PreviewBoundary>
          </div>
        </div>
      </div>
    </div>
  );
}
