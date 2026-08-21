import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Rolling FPS readout for the playground. Updates state twice a second, not
 * every frame — a monitor that tanks the thing it measures is useless.
 */
export function FpsMeter({ className }: { className?: string }) {
  const [fps, setFps] = useState(60);
  const frames = useRef(0);
  const last = useRef(performance.now());

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      frames.current += 1;
      const now = performance.now();
      const elapsed = now - last.current;
      if (elapsed >= 500) {
        setFps(Math.round((frames.current * 1000) / elapsed));
        frames.current = 0;
        last.current = now;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const tone =
    fps >= 55 ? "text-emerald-400" : fps >= 35 ? "text-amber-400" : "text-rose-400";

  return (
    <span
      className={cn(
        "rounded-full border border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_80%,transparent)] px-2.5 py-1 font-mono text-[10px] backdrop-blur-md",
        tone,
        className,
      )}
    >
      {fps} fps
    </span>
  );
}
