import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { capDpr, createRafLoop, scaleCount } from "@/lib/performance";
import { withAlpha, resolveColor } from "@/lib/colors";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ParticlesProps = {
  className?: string;
  /** Desktop count. Automatically scaled down on smaller screens. */
  count?: number;
  color?: string;
  size?: [number, number];
  speed?: number;
  opacity?: number;
  /** Draw lines between particles that are close together. */
  connect?: boolean;
  connectDistance?: number;
  /** Pointer pushes particles away. */
  repel?: boolean;
  repelRadius?: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
};

/**
 * Canvas particle field.
 *
 * Performance contract (blueprint §61):
 * - DPR capped at 2
 * - count scaled down on small screens
 * - loop paused when off-screen or when the tab is hidden
 * - RAF cancelled and listeners removed on unmount
 */
export function Particles({
  className,
  count = 90,
  color,
  size = [1, 2.4],
  speed = 0.25,
  opacity = 0.6,
  connect = false,
  connectDistance = 120,
  repel = false,
  repelRadius = 130,
}: ParticlesProps) {
  // Read as numbers so an inline `size={[1, 2]}` does not reseed every render.
  const [minSize, maxSize] = size;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { ref: wrapRef, inView } = useInView<HTMLDivElement>({ margin: "120px" });
  const inViewRef = useRef(inView);
  const reduced = useReducedMotion();

  inViewRef.current = inView;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = capDpr(2);
    const resolved = resolveColor(color, "--primary", "#994ff3");
    const pointer = { x: -9999, y: -9999 };
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    const seed = () => {
      const total = scaleCount(count);
      particles = Array.from({ length: total }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        r: minSize + Math.random() * (maxSize - minSize),
        a: 0.35 + Math.random() * 0.65,
      }));
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const onPointerMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    if (repel) {
      wrap.addEventListener("pointermove", onPointerMove, { passive: true });
      wrap.addEventListener("pointerleave", onPointerLeave);
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;

          if (repel) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < repelRadius && dist > 0.01) {
              const push = (1 - dist / repelRadius) * 1.6;
              p.x += (dx / dist) * push;
              p.y += (dy / dist) * push;
            }
          }

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(resolved, p.a * opacity);
        ctx.fill();
      }

      if (connect) {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist > connectDistance) continue;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = withAlpha(
              resolved,
              (1 - dist / connectDistance) * 0.18 * opacity,
            );
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    draw();

    const stop = createRafLoop(draw, { active: () => inViewRef.current });

    return () => {
      stop();
      observer.disconnect();
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [
    count,
    color,
    speed,
    opacity,
    connect,
    connectDistance,
    repel,
    repelRadius,
    reduced,
    minSize,
    maxSize,
    wrapRef,
  ]);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={cn(
        "absolute inset-0",
        repel ? "pointer-events-auto" : "pointer-events-none",
        className,
      )}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
