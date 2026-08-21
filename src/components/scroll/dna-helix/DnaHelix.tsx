import { useEffect, useRef, type RefObject } from "react";
import { useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { readToken, withAlpha } from "@/lib/colors";
import { capDpr, createRafLoop } from "@/lib/performance";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type DnaHelixProps = {
  className?: string;
  /** Full rotations across the element's scroll range. */
  turns?: number;
  /** Points per strand — density of the dots. */
  points?: number;
  /** Horizontal radius of the twist, in px. */
  radius?: number;
  colorA?: string;
  colorB?: string;
  rungColor?: string;
  /** Draw the connecting base-pair rungs. */
  rungs?: boolean;
  /** Soft glow on the front-most dots. */
  glow?: boolean;
  /**
   * Scroll container to track. Omit to track the page — pass a ref when the
   * helix lives inside its own `overflow: auto` box.
   */
  container?: RefObject<HTMLElement | null>;
};

type Dot = { x: number; y: number; z: number; r: number; color: string };

/**
 * Double helix that twists as the page scrolls past it — rotation is driven
 * entirely by scroll progress, not a clock, so it reads as a scroll effect
 * rather than decoration.
 *
 * The fake-3D look is two sine-projected point strands, 180° out of phase:
 * `sin(angle) * radius` gives the horizontal sway, `cos(angle)` gives a
 * depth factor that sizes, dims and z-orders each dot so the far side of the
 * twist visibly recedes.
 */
export function DnaHelix({
  className,
  turns = 3,
  points = 46,
  radius = 56,
  colorA,
  colorB,
  rungColor,
  rungs = true,
  glow = true,
  container,
}: DnaHelixProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { ref: viewRef, inView } = useInView<HTMLDivElement>({ margin: "120px" });
  const inViewRef = useRef(inView);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    container,
    offset: ["start end", "end start"],
  });

  inViewRef.current = inView;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = capDpr(2);
    const resolvedA = colorA || readToken("--primary", "#8b5cf6");
    const resolvedB = colorB || readToken("--secondary", "#06b6d4");
    // a plain neutral, not a token read — --border-strong resolves to rgba()
    // in this theme and the rungs don't need to track the accent colours.
    const resolvedRung = rungColor || "#71717a";

    let width = 0;
    let height = 0;
    let rotation = reduced ? Math.PI / 4 : scrollYProgress.get() * turns * Math.PI * 2;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const unsubscribe = reduced
      ? undefined
      : scrollYProgress.on("change", (v) => {
          rotation = v * turns * Math.PI * 2;
        });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (width === 0 || height === 0) return;

      const cx = width / 2;
      const strandA: Dot[] = [];
      const strandB: Dot[] = [];

      for (let i = 0; i < points; i++) {
        const t = i / (points - 1);
        const angle = t * turns * Math.PI * 2 + rotation;
        const y = t * height;

        const zA = Math.cos(angle);
        strandA.push({
          x: cx + Math.sin(angle) * radius,
          y,
          z: zA,
          r: 2 + zA * 1.4,
          color: resolvedA,
        });

        const angleB = angle + Math.PI;
        const zB = Math.cos(angleB);
        strandB.push({
          x: cx + Math.sin(angleB) * radius,
          y,
          z: zB,
          r: 2 + zB * 1.4,
          color: resolvedB,
        });
      }

      if (rungs) {
        for (let i = 0; i < points; i += 2) {
          const a = strandA[i];
          const b = strandB[i];
          const depth = (a.z + b.z) / 2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = withAlpha(resolvedRung, 0.15 + depth * 0.15);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      const all = [...strandA, ...strandB].sort((a, b) => a.z - b.z);
      for (const dot of all) {
        const alpha = 0.35 + Math.max(dot.z, 0) * 0.65;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, Math.max(dot.r, 0.6), 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(dot.color, alpha);
        ctx.fill();

        if (glow && dot.z > 0.6) {
          const gradient = ctx.createRadialGradient(
            dot.x,
            dot.y,
            0,
            dot.x,
            dot.y,
            dot.r * 3,
          );
          gradient.addColorStop(0, withAlpha(dot.color, 0.35));
          gradient.addColorStop(1, withAlpha(dot.color, 0));
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }
      }
    };

    draw();

    if (reduced) {
      return () => observer.disconnect();
    }

    const stop = createRafLoop(draw, { active: () => inViewRef.current });

    return () => {
      stop();
      unsubscribe?.();
      observer.disconnect();
    };
  }, [turns, points, radius, colorA, colorB, rungColor, rungs, glow, reduced, scrollYProgress]);

  const setRefs = (node: HTMLDivElement | null) => {
    wrapRef.current = node;
    viewRef.current = node;
  };

  return (
    <div ref={setRefs} className={cn("relative", className)}>
      <canvas ref={canvasRef} aria-hidden className="block size-full" />
    </div>
  );
}
