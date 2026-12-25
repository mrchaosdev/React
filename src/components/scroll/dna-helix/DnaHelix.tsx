import { useEffect, useRef, type RefObject } from "react";
import { useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { withAlpha, resolveColor } from "@/lib/colors";
import { capDpr } from "@/lib/performance";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DnaHelixProps = {
  className?: string;
  /** Which viewport edge to pin to. Ignored when `container` is set. */
  side?: "left" | "right";
  /** Track width, in px. */
  width?: number;
  /** Full rotations across the entire scroll range. */
  turns?: number;
  /** Samples per strand — higher is a smoother curve, not more dots. */
  points?: number;
  /** Horizontal radius of the twist, in px. Keep it under `width / 2`. */
  radius?: number;
  /** Strand line width, in px. */
  thickness?: number;
  colorA?: string;
  colorB?: string;
  rungColor?: string;
  /** Draw the connecting base-pair rungs. */
  rungs?: boolean;
  /** Soft glow on the front-most stretch of each strand. */
  glow?: boolean;
  /** Highlight the strand at the current scroll position, like a scrollbar thumb. */
  thumb?: boolean;
  thumbColor?: string;
  /**
   * Scroll container to track. Omit to track the page — the component then
   * pins itself to the viewport edge. Pass a ref to track a nested
   * `overflow: auto` box instead; in that mode you position it yourself
   * (e.g. `sticky` inside a flex row next to the scrolling column).
   */
  container?: RefObject<HTMLElement | null>;
};

type Point = { x: number; y: number; z: number; boost: number };

type Segment = {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  z: number;
  rung: boolean;
  color: string;
};

/**
 * A scrollbar, shaped like a double helix — two continuous ribbon strands,
 * not a scatter of dots. Pin it to a viewport edge and it reads the page's
 * overall scroll position: the highlighted "thumb" stretch tracks
 * `scrollYProgress` directly, so it moves exactly once for every pixel
 * scrolled, the same contract a native scrollbar has.
 *
 * It only repaints on scroll — there is no idle RAF loop, so it costs
 * nothing while the page sits still.
 *
 * The fake-3D look comes from a sine-projected centreline, 180° out of
 * phase between the two strands: `sin(angle) * radius` gives the horizontal
 * sway, `cos(angle)` gives a depth factor. Every strand and rung segment is
 * built, then the whole set is sorted back-to-front by that depth before
 * drawing, so the near side of the twist correctly overlaps the far side
 * where they cross.
 *
 * The thumb position is the essential information here, so it always
 * tracks scroll live; the rotation is the decorative part, so it freezes
 * under reduced motion instead of spinning with every scroll delta.
 */
export function DnaHelix({
  className,
  side = "right",
  width = 44,
  turns = 10,
  points = 72,
  radius = 13,
  thickness = 7,
  colorA,
  colorB,
  rungColor,
  rungs = true,
  glow = true,
  thumb = true,
  thumbColor,
  container,
}: DnaHelixProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll(container ? { container } : {});

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = capDpr(2);
    const resolvedA = resolveColor(colorA, "--primary", "#fbdd74");
    const resolvedB = resolveColor(colorB, "--secondary", "#4fc4cf");
    const resolvedThumb = resolveColor(thumbColor, "--foreground", "#f5f5f6");
    // a plain neutral, not a token read — --border-strong resolves to rgba()
    // in this theme and the rungs don't need to track the accent colours.
    const resolvedRung = rungColor || "#71717a";

    let cssWidth = 0;
    let cssHeight = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      cssWidth = rect.width;
      cssHeight = rect.height;
      canvas.width = Math.max(1, Math.floor(cssWidth * dpr));
      canvas.height = Math.max(1, Math.floor(cssHeight * dpr));
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const buildStrand = (
      rotation: number,
      phase: number,
      thumbY: number,
    ): Point[] => {
      const cx = cssWidth / 2;
      const strand: Point[] = [];
      for (let i = 0; i < points; i++) {
        const t = i / (points - 1);
        const angle = t * turns * Math.PI * 2 + rotation + phase;
        const y = t * cssHeight;
        const boost = thumb ? Math.max(0, 1 - Math.abs(y - thumbY) / 50) : 0;
        strand.push({
          x: cx + Math.sin(angle) * radius,
          y,
          z: Math.cos(angle),
          boost,
        });
      }
      return strand;
    };

    const draw = (progress: number) => {
      if (cssWidth === 0 || cssHeight === 0) return;
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const rotation = reduced ? 0 : progress * turns * Math.PI * 2;
      const thumbY = progress * cssHeight;

      const strandA = buildStrand(rotation, 0, thumbY);
      const strandB = buildStrand(rotation, Math.PI, thumbY);

      if (thumb) {
        const band = ctx.createLinearGradient(0, thumbY - 50, 0, thumbY + 50);
        band.addColorStop(0, withAlpha(resolvedThumb, 0));
        band.addColorStop(0.5, withAlpha(resolvedThumb, 0.14));
        band.addColorStop(1, withAlpha(resolvedThumb, 0));
        ctx.fillStyle = band;
        ctx.fillRect(0, thumbY - 50, cssWidth, 100);
      }

      const segments: Segment[] = [];
      const rungStep = Math.max(2, Math.round(points / 16));

      for (let i = 0; i < points - 1; i++) {
        const a0 = strandA[i];
        const a1 = strandA[i + 1];
        const avgBoostA = (a0.boost + a1.boost) / 2;
        segments.push({
          ax: a0.x,
          ay: a0.y,
          bx: a1.x,
          by: a1.y,
          z: (a0.z + a1.z) / 2,
          rung: false,
          color: avgBoostA > 0.4 ? resolvedThumb : resolvedA,
        });

        const b0 = strandB[i];
        const b1 = strandB[i + 1];
        const avgBoostB = (b0.boost + b1.boost) / 2;
        segments.push({
          ax: b0.x,
          ay: b0.y,
          bx: b1.x,
          by: b1.y,
          z: (b0.z + b1.z) / 2,
          rung: false,
          color: avgBoostB > 0.4 ? resolvedThumb : resolvedB,
        });

        if (rungs && i % rungStep === 0) {
          segments.push({
            ax: a0.x,
            ay: a0.y,
            bx: b0.x,
            by: b0.y,
            z: (a0.z + b0.z) / 2,
            rung: true,
            color: resolvedRung,
          });
        }
      }

      segments.sort((s1, s2) => s1.z - s2.z);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const seg of segments) {
        const t = (seg.z + 1) / 2;

        if (seg.rung) {
          ctx.beginPath();
          ctx.moveTo(seg.ax, seg.ay);
          ctx.lineTo(seg.bx, seg.by);
          ctx.strokeStyle = withAlpha(seg.color, 0.12 + t * 0.2);
          ctx.lineWidth = 2;
          ctx.stroke();
          continue;
        }

        const lineWidth = thickness * (0.55 + t * 0.45);
        const alpha = 0.55 + t * 0.45;
        const useGlow = glow && t > 0.68;

        if (useGlow) {
          ctx.save();
          ctx.shadowColor = withAlpha(seg.color, 0.7);
          ctx.shadowBlur = lineWidth * 1.8;
        }

        ctx.beginPath();
        ctx.moveTo(seg.ax, seg.ay);
        ctx.lineTo(seg.bx, seg.by);
        ctx.strokeStyle = withAlpha(seg.color, alpha);
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        if (useGlow) ctx.restore();
      }
    };

    const redraw = () => draw(scrollYProgress.get());

    resize();
    redraw();

    const observer = new ResizeObserver(() => {
      resize();
      redraw();
    });
    observer.observe(wrap);

    const unsubscribe = scrollYProgress.on("change", draw);

    return () => {
      unsubscribe();
      observer.disconnect();
    };
  }, [
    turns,
    points,
    radius,
    thickness,
    colorA,
    colorB,
    rungColor,
    rungs,
    glow,
    thumb,
    thumbColor,
    reduced,
    scrollYProgress,
  ]);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={cn(
        "pointer-events-none",
        container
          ? "sticky top-0 h-full"
          : cn("fixed inset-y-0 z-40", side === "left" ? "left-0" : "right-0"),
        className,
      )}
      style={{ width }}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
