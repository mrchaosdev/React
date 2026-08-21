import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { capDpr, createRafLoop } from "@/lib/performance";
import { readToken, withAlpha } from "@/lib/colors";
import { useIsTouch } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TrailCursorProps = {
  className?: string;
  /** Number of segments in the tail. */
  length?: number;
  color?: string;
  width?: number;
  /** 0→1. Lower is a longer, lazier tail. */
  ease?: number;
  /** Confine the trail to the parent box instead of the whole window. */
  contained?: boolean;
};

/**
 * Canvas ribbon that follows the pointer.
 *
 * Off on touch devices and under reduced motion — a cursor effect that a
 * finger cannot drive is dead weight (blueprint §42).
 */
export function TrailCursor({
  className,
  length = 22,
  color,
  width = 6,
  ease = 0.35,
  contained = false,
}: TrailCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (touch || reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host = contained ? canvas.parentElement : null;
    const dpr = capDpr(2);
    const stroke = color || readToken("--primary", "#8b5cf6");
    const points = Array.from({ length }, () => ({ x: -100, y: -100 }));
    const target = { x: -100, y: -100 };
    let active = false;

    const resize = () => {
      const rect = (host ?? document.documentElement).getBoundingClientRect();
      const w = host ? rect.width : window.innerWidth;
      const h = host ? rect.height : window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = host ? new ResizeObserver(resize) : null;
    observer?.observe(host as Element);
    if (!host) window.addEventListener("resize", resize);

    const onMove = (event: PointerEvent) => {
      if (host) {
        const rect = host.getBoundingClientRect();
        target.x = event.clientX - rect.left;
        target.y = event.clientY - rect.top;
      } else {
        target.x = event.clientX;
        target.y = event.clientY;
      }
      if (!active) {
        active = true;
        for (const point of points) {
          point.x = target.x;
          point.y = target.y;
        }
      }
    };

    const onLeave = () => {
      active = false;
    };

    const listenOn: EventTarget = host ?? window;
    listenOn.addEventListener("pointermove", onMove as EventListener, {
      passive: true,
    });
    listenOn.addEventListener("pointerleave", onLeave as EventListener);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!active) return;

      let prev = target;
      for (const point of points) {
        point.x += (prev.x - point.x) * ease;
        point.y += (prev.y - point.y) * ease;
        prev = point;
      }

      for (let i = 0; i < points.length - 1; i++) {
        const t = 1 - i / points.length;
        ctx.beginPath();
        ctx.moveTo(points[i].x, points[i].y);
        ctx.lineTo(points[i + 1].x, points[i + 1].y);
        ctx.strokeStyle = withAlpha(stroke, t * 0.9);
        ctx.lineWidth = width * t;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    const stop = createRafLoop(draw);

    return () => {
      stop();
      observer?.disconnect();
      if (!host) window.removeEventListener("resize", resize);
      listenOn.removeEventListener("pointermove", onMove as EventListener);
      listenOn.removeEventListener("pointerleave", onLeave as EventListener);
    };
  }, [length, color, width, ease, contained, touch, reduced]);

  if (touch || reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn(
        "pointer-events-none z-[60]",
        contained ? "absolute inset-0" : "fixed inset-0",
        className,
      )}
    />
  );
}
