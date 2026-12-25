import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { FRAME_READY } from "./FrameStage";

export type SectionFrameProps = {
  id: string;
  title: string;
  /** Real viewport of the iframe, in CSS px. Scaled down to fit the column. */
  width?: number;
  /** Tallest the viewport gets. Short sections shrink it to fit. */
  height?: number;
  /** Decorative thumbnail: inert, hidden from assistive tech, unmounted off-screen. */
  thumbnail?: boolean;
  /** Widen the viewport past `width` when the column has more room. */
  fill?: boolean;
  onResize?: (size: { width: number; height: number; scale: number }) => void;
  className?: string;
};

export const frameSrc = (id: string, mode: "full" | "thumb" = "full") =>
  `${import.meta.env.BASE_URL}frame/sections/${id}${mode === "thumb" ? "?thumb" : ""}`;

/**
 * A section in its own iframe, so media queries, viewport units, sticky and
 * fixed positioning all behave as they would on a screen of that size.
 */
export function SectionFrame({
  id,
  title,
  width: minWidth = 1280,
  height: maxHeight = 800,
  thumbnail = false,
  fill = false,
  onResize,
  className,
}: SectionFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  const [near, setNear] = useState(!thumbnail);
  const [loaded, setLoaded] = useState(false);
  const [height, setHeight] = useState(maxHeight);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const width = fill ? Math.max(minWidth, Math.floor(available)) : minWidth;
  const scale = Math.min(1, available / width);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const resize = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    resize.observe(node);
    if (!thumbnail) return () => resize.disconnect();

    const visibility = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setLoaded(false);
      },
      { rootMargin: "200px" },
    );
    visibility.observe(node);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, [thumbnail]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== FRAME_READY) return;
      // Measured once: a section sized in vh would otherwise shrink forever.
      if (!thumbnail) setHeight(Math.min(maxHeight, Math.max(120, event.data.height)));
      setLoaded(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [thumbnail, maxHeight]);

  useEffect(() => {
    if (scale) onResize?.({ width, height, scale });
  }, [width, height, scale, onResize]);

  return (
    <div
      ref={ref}
      className={cn("relative w-full overflow-hidden", className)}
      style={thumbnail ? { aspectRatio: `${width} / ${height}` } : { height: height * scale || 320 }}
      aria-hidden={thumbnail || undefined}
      inert={thumbnail}
    >
      {!loaded ? (
        <div className="absolute inset-0 z-10 grid place-items-center bg-[var(--surface)] text-xs text-[var(--muted)]">
          Loading preview…
        </div>
      ) : null}
      {near && scale ? (
        <iframe
          ref={frameRef}
          src={frameSrc(id, thumbnail ? "thumb" : "full")}
          title={title}
          tabIndex={thumbnail ? -1 : undefined}
          className={cn("absolute top-0 origin-top-left border-0", thumbnail && "pointer-events-none")}
          style={{
            width,
            height,
            left: Math.max(0, (available - width * scale) / 2),
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </div>
  );
}
