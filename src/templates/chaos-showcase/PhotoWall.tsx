import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export type WallPhoto = { src: string; alt: string };

const COLS = 8;
const ROWS = 6;

/** Steps that keep copies of a photo far apart, across the wrap too (tuned for 13 photos). */
const pick = (index: number, count: number) => ((index % COLS) * 12 + Math.floor(index / COLS) * 11) % count;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** A field of photos with no edges. Drag it, use the arrow keys, or tab from photo to photo. */
export function PhotoWall({ photos, onOpen, className }: { photos: WallPhoto[]; onOpen: (photo: WallPhoto) => void; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "0px" });
  const reduced = useReducedMotion();
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const at = useRef({ x: 0, y: 0, vx: 0, vy: 0, dragging: false, moved: 0, px: 0, py: 0 });

  // one tab stop per photo, not one per copy
  const seen = new Set<number>();
  const firsts = new Set<number>();
  for (let index = 0; index < COLS * ROWS; index++) {
    const photo = pick(index, photos.length);
    if (!seen.has(photo)) firsts.add(index);
    seen.add(photo);
  }

  const draw = useCallback(() => {
    const box = ref.current;
    if (!box) return;
    const narrow = box.clientWidth < 700;
    // one column and one row are always off screen, so the rest must cover the box
    const cw = Math.max(narrow ? 220 : 400, box.clientWidth / (COLS - 1));
    const ch = Math.max(narrow ? 180 : 300, box.clientHeight / (ROWS - 1));
    const width = cw * COLS;
    const height = ch * ROWS;
    tiles.current.forEach((tile, index) => {
      if (!tile) return;
      const col = index % COLS;
      const row = Math.floor(index / COLS);
      // odd columns sit half a row lower, so nothing lines up into a table
      const x = wrap(col * cw + at.current.x + cw, width) - cw;
      const y = wrap(row * ch + (col % 2) * (ch / 2) + at.current.y + ch, height) - ch;
      tile.style.width = `${cw - 12}px`;
      tile.style.height = `${ch - 12}px`;
      tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }, [ref]);

  useEffect(() => {
    draw();
    const box = ref.current;
    if (!box) return;
    const resize = new ResizeObserver(draw);
    resize.observe(box);
    return () => resize.disconnect();
  }, [draw, ref]);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const tick = () => {
      const s = at.current;
      const idle = !reduced && !box?.matches(":hover, :focus-within");
      if (!s.dragging) {
        s.x += s.vx + (idle ? -0.35 : 0);
        s.y += s.vy + (idle ? -0.15 : 0);
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (idle || Math.abs(s.vx) + Math.abs(s.vy) > 0.02) draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const box = ref.current;
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, draw, ref]);

  const down = (event: PointerEvent) => {
    Object.assign(at.current, { dragging: true, moved: 0, px: event.clientX, py: event.clientY, vx: 0, vy: 0 });
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const s = at.current;
    if (!s.dragging) return;
    const dx = event.clientX - s.px;
    const dy = event.clientY - s.py;
    s.moved += Math.abs(dx) + Math.abs(dy);
    if (s.moved > 6 && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    Object.assign(s, { x: s.x + dx, y: s.y + dy, vx: reduced ? 0 : dx, vy: reduced ? 0 : dy, px: event.clientX, py: event.clientY });
    draw();
  };
  const up = () => {
    at.current.dragging = false;
  };

  const keys = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[event.key];
    if (!step) return;
    event.preventDefault();
    at.current.x += step[0];
    at.current.y += step[1];
    draw();
  };

  const reveal = (tile: HTMLButtonElement) => {
    const box = ref.current;
    if (!box || !tile.matches(":focus-visible")) return;
    const a = tile.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    at.current.x += b.left + b.width / 2 - (a.left + a.width / 2);
    at.current.y += b.top + b.height / 2 - (a.top + a.height / 2);
    draw();
    box.scrollTo(0, 0);
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Photo wall. Drag or use the arrow keys to move around."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      onKeyDown={keys}
      className={cn("relative cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing", className)}
    >
      {Array.from({ length: COLS * ROWS }, (_, index) => {
        const item = photos[pick(index, photos.length)];
        return (
          <button
            key={index}
            type="button"
            ref={(node) => {
              tiles.current[index] = node;
            }}
            tabIndex={firsts.has(index) ? 0 : -1}
            aria-label={`Open: ${item.alt}`}
            onFocus={(event) => reveal(event.currentTarget)}
            onClick={() => at.current.moved <= 6 && onOpen(item)}
            className="absolute top-0 left-0 cursor-[inherit] overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
          >
            <img src={item.src} alt="" draggable={false} className="size-full object-cover" />
          </button>
        );
      })}
    </div>
  );
}
