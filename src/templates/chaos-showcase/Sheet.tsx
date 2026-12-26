import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { print, type Poster } from "./press";

/** A canvas that prints a poster at whatever size it is given. */
export function Sheet({ poster, label, className }: { poster: Poster; label?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(poster);
  latest.current = poster;

  useEffect(() => {
    const canvas = ref.current!;
    const watch = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      print(canvas, latest.current);
    });
    watch.observe(canvas);
    return () => watch.disconnect();
  }, []);
  useEffect(() => print(ref.current!, poster), [poster]);

  return <canvas ref={ref} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} className={cn("block size-full", className)} />;
}
