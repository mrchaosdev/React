import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FrameScrubProps = {
  frames: string[];
  /** 0 to 1. The picture eases towards it, so a mouse wheel does not step. */
  progress: MotionValue<number>;
  /** Mix the two nearest frames. For a still camera; a moving one would ghost. */
  blend?: boolean;
  fit?: "cover" | "contain";
  label: string;
  className?: string;
};

/** Order that fills in evenly: every 8th frame first, then the gaps, so scrubbing works early. */
function coarseFirst(count: number) {
  const seen = new Set<number>([0]);
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < count; i += step) seen.add(i);
  return [...seen];
}

/** Pre-rendered frames on a canvas, scrubbed by a motion value. */
export function FrameScrub({ frames, progress, blend = false, fit = "cover", label, className }: FrameScrubProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const images: (HTMLImageElement | undefined)[] = [];
    let at = progress.get();
    let drawn = -1;
    let raf = 0;
    let last = 0;
    let gone = false;

    const nearest = (index: number) => {
      for (let d = 0; d < frames.length; d++) {
        const image = images[index - d] ?? images[index + d];
        if (image) return image;
      }
    };
    const draw = (image: HTMLImageElement, alpha: number) => {
      const pick = fit === "cover" ? Math.max : Math.min;
      const scale = pick(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    };
    const paint = () => {
      const exact = Math.min(1, Math.max(0, at)) * (frames.length - 1);
      const index = blend ? Math.floor(exact) : Math.round(exact);
      const a = nearest(index);
      if (!a) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mix = exact - index;
      const b = blend && mix > 0.01 ? nearest(index + 1) : undefined;
      if (b && b !== a) {
        // adding the two weighted pictures keeps clear edges exactly as clear as they were
        draw(a, 1 - mix);
        ctx.globalCompositeOperation = "lighter";
        draw(b, mix);
        ctx.globalCompositeOperation = "source-over";
      } else draw(a, 1);
      ctx.globalAlpha = 1;
    };
    const tick = (now: number) => {
      raf = 0;
      const target = progress.get();
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      at = reduced || Math.abs(target - at) < 0.0004 ? target : at + (target - at) * (1 - Math.exp(-dt * 11));
      const key = blend ? at : Math.round(at * (frames.length - 1));
      if (key !== drawn) {
        drawn = key;
        paint();
      }
      if (at !== target) wake();
      else last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      paint();
    });
    size.observe(canvas);
    const stop = progress.on("change", wake);

    // six at a time, so the page's own pictures are not stuck behind a hundred frames
    const queue = coarseFirst(frames.length);
    const next = () => {
      const index = queue.shift();
      if (index === undefined || gone) return;
      const image = new Image();
      image.src = frames[index];
      image
        .decode()
        .then(() => {
          images[index] = image;
          drawn = -1;
          wake();
        })
        .catch(() => {})
        .finally(next);
    };
    for (let i = 0; i < 6; i++) next();

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      stop();
    };
  }, [frames, progress, blend, fit, reduced]);

  return <canvas ref={ref} role="img" aria-label={label} className={cn("block size-full", className)} />;
}
