import { Reorder, useDragControls } from "motion/react";
import { GripVertical, Heart, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { clock, cover, type Track } from "./library";
import { Scrubber } from "./Scrubber";
import type { Player } from "./usePlayer";

const round = "grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] hover:bg-[var(--wash)] active:scale-95";

export function NowPlaying({ player }: { player: Player }) {
  const { track, playing, queue, likes, volume } = player;
  const { album } = track;
  const liked = likes.includes(track.id);

  return (
    <div className="flex h-full flex-col gap-5 px-5 pt-5 pb-6 sm:px-8 lg:px-6">
      <div className="relative mr-[22%] shrink-0">
        <div
          aria-hidden="true"
          className={cn("absolute top-[3%] right-0 aspect-square h-[94%] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]", playing ? "translate-x-[27%]" : "translate-x-[8%]")}
        >
          <div
            className="size-full animate-[spin_1.8s_linear_infinite] rounded-full motion-reduce:animate-none"
            style={{
              animationPlayState: playing ? "running" : "paused",
              background: "conic-gradient(from 20deg,transparent 0 8%,rgb(255 255 255/.2) 12%,transparent 17% 50%,transparent 58%,rgb(255 255 255/.2) 62%,transparent 67%),repeating-radial-gradient(#0c0c0d 0 1.5px,#1b1b1d 2px 3px)",
            }}
          >
            <img src={cover(album)} alt="" className="absolute inset-[33%] size-[34%] rounded-full object-cover" />
          </div>
        </div>
        <img key={album.id} src={cover(album)} alt={album.alt} width={1000} height={1000} className="relative block aspect-square w-full animate-[hs-in_.5s_cubic-bezier(.2,.8,.2,1)] shadow-[0_14px_34px_-10px_rgb(0_0_0/.45)] motion-reduce:animate-none" />
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0" aria-live="polite">
          <p className="font-[Anybody,sans-serif] text-2xl leading-tight font-extrabold text-balance">{track.title}</p>
          <p className="mt-1 truncate">{album.artist}</p>
        </div>
        <button type="button" aria-pressed={liked} aria-label={liked ? "Remove from liked songs" : "Add to liked songs"} onClick={() => player.like(track.id)} className={round}>
          <Heart className={cn("size-5 transition-transform", liked && "scale-110 fill-[var(--mark)] text-[var(--mark)]")} />
        </button>
      </div>

      <Scrubber player={player} />

      <div className="flex items-center gap-1">
        <button type="button" aria-label="Back" onClick={player.back} className={round}><SkipBack className="size-5 fill-current" /></button>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={player.toggle}
          className="grid size-14 shrink-0 place-items-center rounded-full bg-[var(--foreground)] text-[var(--background)] transition-transform active:scale-95"
        >
          {playing ? <Pause className="size-6 fill-current" /> : <Play className="size-6 translate-x-0.5 fill-current" />}
        </button>
        <button type="button" aria-label="Next song" onClick={player.skip} className={round}><SkipForward className="size-5 fill-current" /></button>
        <button type="button" aria-label={volume ? "Mute" : "Unmute"} onClick={() => player.setVolume(volume ? 0 : 0.8)} className={cn(round, "ml-auto")}>
          {volume ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          aria-label="Volume"
          onChange={(event) => player.setVolume(Number(event.target.value))}
          className="h-11 w-20 cursor-pointer accent-[var(--foreground)] xl:w-24"
        />
      </div>

      <div className="flex min-h-0 flex-col lg:flex-1">
        <h2 className="mb-2 flex items-baseline justify-between font-semibold">
          Next up
          {queue.length > 0 && <button type="button" onClick={() => player.setQueue([])} className="py-1 text-sm font-normal underline-offset-4 hover:underline">Clear</button>}
        </h2>
        {queue.length === 0 ? (
          <p className="text-sm">Nothing lined up. The library carries on in order.</p>
        ) : (
          <Reorder.Group axis="y" values={queue} onReorder={player.setQueue} layoutScroll className="-mx-2 max-h-64 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin] lg:max-h-none lg:flex-1">
            {queue.map((item) => (
              <Queued key={item.id} item={item} onRemove={() => player.setQueue(queue.filter((other) => other !== item))} />
            ))}
          </Reorder.Group>
        )}
      </div>
    </div>
  );
}

/** Only the handle drags, so a thumb on the row still scrolls the page. */
function Queued({ item, onRemove }: { item: Track; onRemove: () => void }) {
  const grip = useDragControls();
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={grip} className="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-[var(--wash)]">
      <img src={cover(item.album)} alt="" loading="lazy" draggable={false} className="size-10 shrink-0" />
      <span className="min-w-0 flex-1 text-sm leading-snug">
        <span className="block truncate font-semibold">{item.title}</span>
        <span className="block truncate">{item.album.artist}</span>
      </span>
      <span className="text-xs tabular-nums group-hover:hidden">{clock(item.seconds)}</span>
      <button type="button" aria-label={`Remove ${item.title} from the queue`} onClick={onRemove} className="grid size-8 shrink-0 place-items-center rounded-full opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100">
        <X className="size-4" />
      </button>
      <span aria-hidden="true" onPointerDown={(event) => grip.start(event)} className="-my-1.5 -mr-2 grid h-12 w-8 shrink-0 cursor-grab touch-none place-items-center opacity-60 active:cursor-grabbing"><GripVertical className="size-4" /></span>
    </Reorder.Item>
  );
}
