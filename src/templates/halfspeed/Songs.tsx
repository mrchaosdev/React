import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Heart, ListPlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { GENRES, TRACKS, clock, cover, type Album, type Track } from "./library";
import { Meter } from "./Scrubber";
import type { Player } from "./usePlayer";

type Sort = { by: "title" | "artist" | "genre" | "seconds"; down: boolean } | null;
const value = (track: Track, by: NonNullable<Sort>["by"]) => (by === "title" ? track.title : by === "seconds" ? track.seconds : track.album[by]);

export type Filter = { kind: "all" } | { kind: "liked" } | { kind: "genre"; genre: string } | { kind: "album"; album: Album };

export function Songs({ player, query, onClearQuery, filter, onFilter }: { player: Player; query: string; onClearQuery: () => void; filter: Filter; onFilter: (filter: Filter) => void }) {
  const [sort, setSort] = useState<Sort>(null);
  const [added, setAdded] = useState("");

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const list = TRACKS.filter((track) => {
      const { album } = track;
      if (filter.kind === "liked" && !player.likes.includes(track.id)) return false;
      if (filter.kind === "genre" && album.genre !== filter.genre) return false;
      if (filter.kind === "album" && album !== filter.album) return false;
      const text = `${track.title} ${album.title} ${album.artist} ${album.genre} ${album.year}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    if (sort) {
      list.sort((a, b) => {
        const [x, y] = [value(a, sort.by), value(b, sort.by)];
        return (typeof x === "number" ? x - (y as number) : x.localeCompare(y as string)) * (sort.down ? -1 : 1);
      });
    }
    return list;
  }, [filter, player.likes, query, sort]);

  const minutes = Math.round(shown.reduce((sum, track) => sum + track.seconds, 0) / 60);
  const chip = (on: boolean) => cn("h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors", on ? "bg-[var(--foreground)] text-[var(--background)]" : "hover:bg-[var(--wash)]");
  const head = (by: NonNullable<Sort>["by"], label: string, className?: string) => (
    <th scope="col" aria-sort={sort?.by === by ? (sort.down ? "descending" : "ascending") : "none"} className={cn("p-0 text-left font-semibold", className)}>
      <button type="button" onClick={() => setSort((now) => (now?.by !== by ? { by, down: false } : now.down ? null : { by, down: true }))} className="flex h-10 items-center gap-1 underline-offset-4 hover:underline">
        {label}
        {sort?.by === by && (sort.down ? <ArrowDown className="size-3.5" /> : <ArrowUp className="size-3.5" />)}
      </button>
    </th>
  );

  return (
    <section id="songs" aria-label="Songs" className="scroll-mt-16 border-t-2 border-current px-5 pt-5 pb-10 sm:px-8 lg:scroll-mt-0">
      <div className="-mx-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-3 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={filter.kind === "all"} onClick={() => onFilter({ kind: "all" })} className={chip(filter.kind === "all")}>All songs</button>
        <button type="button" aria-pressed={filter.kind === "liked"} onClick={() => onFilter({ kind: "liked" })} className={cn(chip(filter.kind === "liked"), "flex items-center gap-1.5")}>
          <Heart className="size-4" /> Liked {player.likes.length > 0 && player.likes.length}
        </button>
        {GENRES.map((genre) => {
          const on = filter.kind === "genre" && filter.genre === genre;
          return <button key={genre} type="button" aria-pressed={on} onClick={() => onFilter(on ? { kind: "all" } : { kind: "genre", genre })} className={chip(on)}>{genre}</button>;
        })}
      </div>

      <div className="mt-5 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2 text-sm" aria-live="polite">
        {filter.kind === "album" && (
          <button type="button" onClick={() => onFilter({ kind: "all" })} className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--foreground)] pr-2.5 pl-3 font-semibold text-[var(--background)]">
            {filter.album.title} <X className="size-4" aria-label="Show every record" />
          </button>
        )}
        <span>{shown.length} {shown.length === 1 ? "song" : "songs"}, {minutes} minutes</span>
        <span className="font-semibold">{added}</span>
      </div>

      {shown.length === 0 ? (
        <div className="py-16">
          <p className="font-[Anybody,sans-serif] text-3xl font-extrabold">{filter.kind === "liked" && !query ? "No liked songs yet" : `No songs match “${query}”`}</p>
          <p className="mt-3 max-w-md">{filter.kind === "liked" && !query ? "Press the heart next to any song and it will be kept here, in this browser." : "Try an artist, a genre or a year."}</p>
          <button type="button" onClick={() => { onClearQuery(); onFilter({ kind: "all" }); }} className="mt-5 h-11 rounded-full bg-[var(--foreground)] px-5 font-semibold text-[var(--background)]">Show all songs</button>
        </div>
      ) : (
        <table className="mt-1 w-full table-fixed border-collapse text-sm">
          <thead>
            <tr>
              {head("title", "Song")}
              {head("artist", "Artist", "hidden w-[30%] md:table-cell")}
              {head("genre", "Genre", "hidden w-[16%] xl:table-cell")}
              {head("seconds", "Length", "w-16")}
              <th className="w-[5.5rem]"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((track) => {
              const current = track.id === player.track.id;
              const liked = player.likes.includes(track.id);
              return (
                <tr
                  key={track.id}
                  aria-current={current || undefined}
                  className={cn("group cursor-pointer border-t border-[var(--border)]", current ? "bg-[var(--wash)]" : "hover:bg-[var(--wash)]")}
                  onClick={() => (current ? player.toggle() : player.pick(track, shown))}
                >
                  <td className="p-0">
                    <button type="button" aria-label={`${current && player.playing ? "Pause" : "Play"} ${track.title} by ${track.album.artist}`} className="flex w-full min-w-0 items-center gap-3 py-2 pl-2 text-left">
                      <span className="relative size-11 shrink-0">
                        <img src={cover(track.album)} alt="" loading="lazy" className="size-full" />
                        {current && <span className="absolute inset-0 grid place-items-center bg-black/55 text-white"><Meter player={player} /></span>}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-base font-semibold">{track.title}</span>
                        <span className="block truncate">
                          <span className="md:hidden">{track.album.artist}</span>
                          <span className="hidden md:inline">{track.album.title}</span>
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="hidden truncate pr-3 md:table-cell">{track.album.artist}</td>
                  <td className="hidden truncate xl:table-cell">{track.album.genre}</td>
                  <td className="tabular-nums">{clock(track.seconds)}</td>
                  <td className="p-0">
                    <span className="flex justify-end">
                      <button type="button" aria-label={`Play ${track.title} next`} title="Play next" onClick={(event) => { event.stopPropagation(); player.playNext(track); setAdded(`${track.title} plays next`); }} className="grid size-11 place-items-center rounded-full opacity-60 group-hover:opacity-100 hover:bg-[var(--wash)] focus-visible:opacity-100"><ListPlus className="size-[1.15rem]" /></button>
                      <button type="button" aria-pressed={liked} aria-label={`Like ${track.title}`} onClick={(event) => { event.stopPropagation(); player.like(track.id); }} className={cn("grid size-11 place-items-center rounded-full group-hover:opacity-100 hover:bg-[var(--wash)] focus-visible:opacity-100", !liked && "opacity-60")}><Heart className={cn("size-[1.15rem]", liked && "fill-[var(--mark)] text-[var(--mark)]")} /></button>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
