import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { capDpr, createRafLoop, scaleCount } from "@/lib/performance";
import { withAlpha, resolveColor } from "@/lib/colors";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type StarfieldProps = {
  className?: string;
  count?: number;
  /** Travel speed toward the camera. */
  speed?: number;
  color?: string;
  /** Stretch stars into streaks — the hyperspace look. */
  warp?: boolean;
  depth?: number;
};

type Star = { x: number; y: number; z: number; pz: number };

/**
 * Perspective-projected starfield. Stars are stored in camera space and
 * recycled when they pass the near plane, so allocation happens once.
 */
export function Starfield({
  className,
  count = 320,
  speed = 1,
  color,
  warp = true,
  depth = 900,
}: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { ref: wrapRef, inView } = useInView<HTMLDivElement>({ margin: "100px" });
  const inViewRef = useRef(inView);
  const reduced = useReducedMotion();
  inViewRef.current = inView;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = capDpr(2);
    const tint = resolveColor(color, "--foreground", "#ffffff");
    let width = 0;
    let height = 0;
    let stars: Star[] = [];

    const spawn = (): Star => ({
      x: (Math.random() - 0.5) * width * 1.6,
      y: (Math.random() - 0.5) * height * 1.6,
      z: Math.random() * depth,
      pz: 0,
    });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: scaleCount(count) }, spawn);
      for (const star of stars) star.pz = star.z;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const step = reduced ? 0 : speed * 240 * dt;

      for (const star of stars) {
        star.pz = star.z;
        star.z -= step;

        if (star.z <= 1) {
          Object.assign(star, spawn(), { z: depth, pz: depth });
          continue;
        }

        const scale = depth / star.z;
        const x = cx + star.x * scale * 0.5;
        const y = cy + star.y * scale * 0.5;
        if (x < -50 || x > width + 50 || y < -50 || y > height + 50) continue;

        const size = Math.max(scale * 0.35, 0.4);
        const alpha = Math.min(scale * 0.5, 1);

        if (warp && !reduced) {
          const prevScale = depth / star.pz;
          const px = cx + star.x * prevScale * 0.5;
          const py = cy + star.y * prevScale * 0.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          ctx.strokeStyle = withAlpha(tint, alpha * 0.8);
          ctx.lineWidth = size;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = withAlpha(tint, alpha);
          ctx.fill();
        }
      }
    };

    draw(0);
    const stop = createRafLoop(draw, { active: () => inViewRef.current });

    return () => {
      stop();
      observer.disconnect();
    };
  }, [count, speed, color, warp, depth, reduced, wrapRef]);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
