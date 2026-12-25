import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type ProductTurntableProps = {
  /** One full turn, in order. 36 to 72 images is enough. */
  frames: string[];
  label: string;
  /** Frame shown first. */
  start?: number;
  /** Full turns for one drag across the whole width. */
  turns?: number;
  width?: number;
  height?: number;
  className?: string;
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** Drag to spin a product that was rendered or photographed from every side. */
export function ProductTurntable({ frames, label, start = 0, turns = 0.8, width = 1200, height = 900, className }: ProductTurntableProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "300px", once: true });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const spin = useRef({ at: start, speed: 0, x: 0, raf: 0, dragging: false });
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState(start);
  const count = frames.length;
  const list = frames.join("|");

  const draw = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const wanted = Math.round(spin.current.at);
    // until everything has arrived, show the closest angle that has
    for (let away = 0; away <= count / 2; away++) {
      const image = [wanted + away, wanted - away].map((i) => images.current[wrap(i, count)]).find((img) => img?.complete && img.naturalWidth);
      if (image) {
        ctx.drawImage(image, 0, 0, width, height);
        break;
      }
    }
    setFrame(wrap(wanted, count));
  };
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    if (!inView) return;
    const urls = list.split("|");
    let gone = false;
    const load = (index: number) =>
      new Promise<void>((resolve) => {
        const image = new Image();
        image.onload = image.onerror = () => {
          if (!gone && Math.abs(index - wrap(Math.round(spin.current.at), urls.length)) < 3) drawRef.current();
          resolve();
        };
        image.src = urls[index];
        images.current[index] = image;
      });
    const spinner = spin.current;
    // the visible angle first, then every fourth, then the gaps
    load(wrap(start, urls.length)).then(() => {
      if (gone) return;
      const order = [0, 2, 1, 3].flatMap((offset) => urls.map((_, i) => i).filter((i) => i % 4 === offset));
      order.filter((i) => !images.current[i]).forEach(load);
    });
    return () => {
      gone = true;
      images.current = [];
      cancelAnimationFrame(spinner.raf);
    };
  }, [inView, list, start]);

  const coast = () => {
    const s = spin.current;
    s.speed *= 0.94;
    s.at += s.speed;
    drawRef.current();
    s.raf = Math.abs(s.speed) > 0.04 ? requestAnimationFrame(coast) : 0;
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    cancelAnimationFrame(spin.current.raf);
    event.currentTarget.setPointerCapture(event.pointerId);
    Object.assign(spin.current, { dragging: true, x: event.clientX, speed: 0 });
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (!s.dragging) return;
    const step = ((event.clientX - s.x) / event.currentTarget.clientWidth) * count * turns;
    Object.assign(s, { x: event.clientX, at: s.at + step, speed: step });
    draw();
  };
  const up = () => {
    if (!spin.current.dragging) return;
    spin.current.dragging = false;
    if (!reduced) coast();
  };
  const keys = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: count / 8, PageDown: -count / 8 }[event.key];
    if (step === undefined && event.key !== "Home") return;
    event.preventDefault();
    cancelAnimationFrame(spin.current.raf);
    spin.current.at = step === undefined ? start : Math.round(spin.current.at + step);
    draw();
  };

  const degrees = Math.round((frame / count) * 360);
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={degrees}
      aria-valuetext={`${degrees} degrees`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
      className={cn("relative w-full cursor-grab touch-pan-y overflow-hidden bg-[#c9c8c5] select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black active:cursor-grabbing", className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <canvas ref={canvasRef} width={width} height={height} className="size-full object-cover" />
      <div aria-hidden className="pointer-events-none absolute inset-x-[12%] bottom-[6%] h-px bg-black/25">
        <span className="absolute -top-[3px] size-[7px] -translate-x-1/2 rounded-full bg-black" style={{ left: `${(frame / (count - 1)) * 100}%` }} />
      </div>
    </div>
  );
}

export default ProductTurntable;
