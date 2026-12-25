import { useEffect, useRef, useState, type PointerEvent } from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ALBUMS, cover, type Album } from "./library";
import type { Player } from "./usePlayer";

const COUNT = ALBUMS.length;
const wrap = (value: number) => ((value % COUNT) + COUNT) % COUNT;
/** Signed distance on the ring of sleeves, so the shelf never ends. */
const away = (index: number, position: number) => wrap(index - position + COUNT / 2) - COUNT / 2;

export function Shelf({ player, onOpen }: { player: Player; onOpen: (album: Album) => void }) {
  const calm = useReducedMotion();
  const playingIndex = ALBUMS.indexOf(player.track.album);
  const position = useMotionValue(playingIndex);
  const [front, setFront] = useState(playingIndex);
  const stage = useRef<HTMLDivElement>(null);
  const sleeves = useRef<(HTMLButtonElement | null)[]>([]);
  const hand = useRef<{ x: number; from: number; moved: boolean; last: number; speed: number; time: number } | null>(null);
  const dragged = useRef(false);

  const place = (at: number) => {
    const size = sleeves.current[0]?.offsetWidth ?? 280;
    for (const [i, node] of sleeves.current.entries()) {
      if (!node) continue;
      const off = away(i, at);
      const near = Math.max(-1, Math.min(1, off));
      const x = near * size * 0.74 + (off - near) * size * 0.34;
      node.style.transform = `translate3d(${x}px,0,${-Math.abs(near) * size * 0.55 - Math.abs(off - near) * 26}px) rotateY(${-near * 56}deg)`;
      node.style.zIndex = String(100 - Math.round(Math.abs(off) * 10));
      node.style.opacity = String(Math.max(0, Math.min(1, 5.6 - Math.abs(off))));
      node.style.visibility = Math.abs(off) > 5.5 ? "hidden" : "visible";
    }
  };
  useMotionValueEvent(position, "change", (at) => {
    place(at);
    setFront(wrap(Math.round(at)));
  });
  useEffect(() => {
    const refit = () => place(position.get());
    refit();
    const watch = new ResizeObserver(refit);
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, [position]);

  const go = (target: number) => {
    if (calm) position.set(target);
    else animate(position, target, { type: "spring", stiffness: 170, damping: 26 });
  };
  const show = (index: number) => go(Math.round(position.get() + away(index, position.get())));
  const step = (by: number) => go(Math.round(position.get()) + by);

  // the shelf turns to whatever starts playing
  useEffect(() => {
    show(playingIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingIndex]);

  const down = (event: PointerEvent) => {
    position.stop();
    dragged.current = false;
    hand.current = { x: event.clientX, from: position.get(), moved: false, last: event.clientX, speed: 0, time: event.timeStamp };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const grip = hand.current;
    if (!grip) return;
    const dx = event.clientX - grip.x;
    if (!grip.moved && Math.abs(dx) < 6) return;
    if (!grip.moved) event.currentTarget.setPointerCapture(event.pointerId);
    grip.moved = dragged.current = true;
    const width = (sleeves.current[0]?.offsetWidth ?? 280) * 0.55;
    const gap = Math.max(1, event.timeStamp - grip.time);
    grip.speed = grip.speed * 0.6 + (((grip.last - event.clientX) / width / gap) * 1000) * 0.4;
    grip.last = event.clientX;
    grip.time = event.timeStamp;
    position.set(grip.from - dx / width);
  };
  const up = () => {
    const grip = hand.current;
    hand.current = null;
    if (grip) go(Math.round(position.get() + (grip.moved ? Math.max(-4, Math.min(4, grip.speed * 0.22)) : 0)));
  };

  const album = ALBUMS[front];
  const live = album === player.track.album && player.playing;
  // short titles stretch out and long ones tuck in, so they all fill about the same line
  const width = Math.round(Math.max(62, Math.min(150, 172 - album.title.length * 5.4)));

  return (
    <section aria-label="Records" className="overflow-hidden">
      <div
        ref={stage}
        role="group"
        aria-label="Record shelf. Use the left and right arrow keys to browse."
        tabIndex={0}
        className="relative grid h-[17rem] cursor-grab touch-pan-y select-none place-items-center outline-offset-[-4px] [perspective:1100px] focus-visible:outline-2 active:cursor-grabbing sm:h-[22rem] xl:h-[25rem]"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          event.stopPropagation();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {ALBUMS.map((item, i) => (
          <button
            key={item.id}
            ref={(node) => {
              sleeves.current[i] = node;
            }}
            type="button"
            tabIndex={-1}
            aria-label={i === front ? `Play ${item.title} by ${item.artist}` : `Show ${item.title} by ${item.artist}`}
            className="absolute w-56 cursor-[inherit] shadow-[0_18px_40px_-12px_rgb(0_0_0/.5)] will-change-transform sm:w-72 xl:w-80"
            onClick={() => {
              if (dragged.current) return;
              if (i === front) player.playAlbum(item);
              else show(i);
            }}
          >
            <img src={cover(item)} alt={item.alt} width={1000} height={1000} draggable={false} className="block aspect-square w-full" />
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-5 px-5 pt-3 pb-9 sm:px-8 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <h2
            className="font-[Anybody,sans-serif] text-[clamp(2rem,4.6vw,4.25rem)] leading-[0.98] font-extrabold text-balance transition-[font-stretch] duration-500"
            style={{ fontStretch: `${width}%` }}
          >
            {album.title}
          </h2>
          <p className="mt-3 text-base">
            {album.artist}, {album.year}. {album.genre} at {album.bpm} beats a minute.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (album === player.track.album ? player.toggle() : player.playAlbum(album))}
            className="flex h-12 items-center gap-2.5 rounded-full bg-[var(--foreground)] pr-6 pl-5 font-semibold text-[var(--background)] transition-transform active:scale-[.97]"
          >
            {live ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
            {live ? "Pause" : "Play record"}
          </button>
          <button type="button" onClick={() => onOpen(album)} className="h-12 rounded-full px-5 font-semibold ring-2 ring-current ring-inset transition-transform active:scale-[.97]">
            See songs
          </button>
          <span className="hidden sm:flex">
            <button type="button" aria-label="Previous record" onClick={() => step(-1)} className="grid size-12 place-items-center rounded-full hover:bg-[var(--wash)]"><ChevronLeft /></button>
            <button type="button" aria-label="Next record" onClick={() => step(1)} className="grid size-12 place-items-center rounded-full hover:bg-[var(--wash)]"><ChevronRight /></button>
          </span>
        </div>
      </div>
    </section>
  );
}
