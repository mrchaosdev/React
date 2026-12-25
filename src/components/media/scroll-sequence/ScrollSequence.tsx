import { useEffect, useRef, useState, type RefObject } from "react";
import { useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type SequenceFrame = {
  progress: number;
  width: number;
  height: number;
  /** Theme colours resolved from the tokens, ready for canvas. */
  colors: { foreground: string; background: string; primary: string; secondary: string; accent: string };
};

export type ScrollSequenceProps = {
  /** Image URLs played as frames. Takes priority over `draw`. */
  frames?: string[];
  /** `contain` keeps the whole frame in view and carries its backdrop on above and below. Suits plain backdrops. */
  fit?: "cover" | "contain";
  /** Procedural renderer, called whenever progress, size or theme changes. */
  draw?: (ctx: CanvasRenderingContext2D, frame: SequenceFrame) => void;
  /** Short lines that swap in along the way; `at` is 0–1. */
  captions?: { at: number; title: string; body?: string }[];
  /** Extra scroll length, in multiples of the stage height. */
  distance?: number;
  height?: number;
  container?: RefObject<HTMLElement | null>;
  /** Drive the frame by hand (0–1) instead of by scroll. */
  progress?: number;
  /** Frame shown under reduced motion. */
  poster?: number;
  label?: string;
  className?: string;
};

/** Default renderer: a stack of rings that twists and opens as you scroll. */
function drawRings(ctx: CanvasRenderingContext2D, { progress, width, height, colors }: SequenceFrame) {
  const unit = Math.min(width, height);
  const rings = 26;
  ctx.lineWidth = Math.max(1, unit * 0.004);
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    const radius = unit * (0.1 + 0.24 * Math.sin(Math.PI * t));
    const spread = unit * (0.25 + 0.35 * progress);
    ctx.strokeStyle = i % 5 === 0 ? colors.primary : colors.foreground;
    ctx.globalAlpha = i % 5 === 0 ? 1 : 0.35;
    ctx.beginPath();
    ctx.ellipse(
      width / 2,
      height / 2 + (t - 0.5) * spread,
      radius,
      radius * (0.18 + 0.2 * progress),
      Math.sin(progress * Math.PI * 2 + t * 3) * 0.35,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** A pinned canvas whose frame is chosen by the scroll position. */
export function ScrollSequence({
  frames,
  fit = "cover",
  draw = drawRings,
  captions = [],
  distance = 2,
  height,
  container,
  progress,
  poster = 0.6,
  label = "Scroll-driven sequence",
  className,
}: ScrollSequenceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintRef = useRef<() => void>(() => {});
  const reduced = useReducedMotion();
  const still = progress !== undefined || reduced;
  const { scrollYProgress } = useScroll({ target: ref, container, offset: ["start start", "end end"] });
  const manual = useMotionValue(progress ?? poster);
  const source = still ? manual : scrollYProgress;
  const [caption, setCaption] = useState(0);
  const captionFor = (p: number) => captions.reduce((found, c, i) => (p >= c.at ? i : found), 0);

  useEffect(() => {
    manual.set(progress ?? poster);
    paintRef.current();
    setCaption(captionFor(source.get()));
  }, [progress, poster, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let visible = false;
    const images = frames?.map(() => new Image());
    const edges = [0, 1].map(() => Object.assign(document.createElement("canvas"), { width: 2, height: 1 }));
    const load = () =>
      images?.forEach((image, i) => {
        image.onload = () => schedule();
        image.src = frames![i];
      });

    const paint = () => {
      raf = 0;
      const { clientWidth: width, clientHeight: h } = canvas;
      if (!visible || !width || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, h);
      const p = Math.min(1, Math.max(0, source.get()));
      if (images?.length) {
        // while frames are still arriving, show the closest one that has
        const wanted = p * (images.length - 1);
        const image = images
          .filter((img) => img.complete && img.naturalWidth)
          .reduce<HTMLImageElement | null>(
            (best, img) => (!best || Math.abs(images.indexOf(img) - wanted) < Math.abs(images.indexOf(best) - wanted) ? img : best),
            null,
          );
        if (!image) return;
        const pick = fit === "cover" || width / h > image.naturalWidth / image.naturalHeight ? Math.max : Math.min;
        const scale = pick(width / image.naturalWidth, h / image.naturalHeight);
        const w = image.naturalWidth * scale;
        const ih = Math.round(image.naturalHeight * scale);
        const top = Math.round((h - ih) / 2);
        ctx.drawImage(image, (width - w) / 2, top, w, ih);
        if (top > 0) {
          // carry the backdrop on: the corner colours of each edge row, feathered over the frame
          const { naturalWidth: nw, naturalHeight: nh } = image;
          edges.forEach((edge, row) => {
            const pen = edge.getContext("2d")!;
            pen.drawImage(image, 0, row * (nh - 2), 8, 2, 0, 0, 1, 1);
            pen.drawImage(image, nw - 8, row * (nh - 2), 8, 2, 1, 0, 1, 1);
          });
          const fill = (row: number, y: number, tall: number) => ctx.drawImage(edges[row], 0.5, 0, 1, 1, 0, y, w, tall);
          fill(0, 0, top);
          fill(1, top + ih, h - top - ih);
          const feather = Math.round(ih * 0.14);
          for (let i = 0; i < feather; i++) {
            ctx.globalAlpha = (1 - i / feather) ** 2;
            fill(0, top + i, 1);
            fill(1, top + ih - 1 - i, 1);
          }
          ctx.globalAlpha = 1;
        }
        return;
      }
      const styles = getComputedStyle(canvas);
      const token = (name: string) => styles.getPropertyValue(name).trim();
      ctx.save();
      draw(ctx, {
        progress: p,
        width,
        height: h,
        colors: {
          foreground: token("--foreground"),
          background: token("--background"),
          primary: token("--primary"),
          secondary: token("--secondary"),
          accent: token("--accent"),
        },
      });
      ctx.restore();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paintRef.current = schedule;

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    view.observe(canvas);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        load();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(canvas);
    const size = new ResizeObserver(schedule);
    size.observe(canvas);
    // theme switches change the token values without re-rendering React
    const theme = new MutationObserver(schedule);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-preset"] });

    return () => {
      cancelAnimationFrame(raf);
      paintRef.current = () => {};
      view.disconnect();
      near.disconnect();
      size.disconnect();
      theme.disconnect();
    };
  }, [frames, fit, draw, source]);

  useMotionValueEvent(source, "change", (p) => {
    paintRef.current();
    setCaption(captionFor(p));
  });

  const stage = height ? `${height}px` : "100svh";
  const current = captions[caption];

  return (
    <div
      ref={ref}
      className={cn("relative", className)}
      style={{ height: still ? stage : `calc(${stage} * ${1 + distance})` }}
    >
      <div className="sticky top-0 overflow-hidden" style={{ height: stage }}>
        <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 size-full" />
        {current ? (
          <div className="pointer-events-none absolute inset-x-5 bottom-20 max-w-sm sm:inset-x-8">
            <p className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">{current.title}</p>
            {current.body ? <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{current.body}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ScrollSequence;
