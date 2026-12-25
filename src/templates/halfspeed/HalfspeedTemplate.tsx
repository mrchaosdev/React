import { useEffect, useRef, useState } from "react";
import { Pause, Play, Search, SkipForward, X } from "lucide-react";
import { TemplatePage } from "../shared/TemplatePage";
import { cn } from "@/lib/cn";
import { TRACKS, cover } from "./library";
import { NowPlaying } from "./NowPlaying";
import { Shelf } from "./Shelf";
import { Songs, type Filter } from "./Songs";
import { usePlayer } from "./usePlayer";

/** Registered so the whole page can fade from one record's colours to the next. */
const CSS = `
@property --paper { syntax: "<color>"; inherits: true; initial-value: #f7a6c6 }
@property --ink { syntax: "<color>"; inherits: true; initial-value: #2b0a1a }
@property --mark { syntax: "<color>"; inherits: true; initial-value: #8a1648 }
.hs { transition: --paper .9s ease, --ink .9s ease, --mark .9s ease }
@keyframes hs-in { from { opacity: 0; transform: translateX(-14px) } }
@media (prefers-reduced-motion: reduce) { .hs { transition: none } }`;

export default function HalfspeedTemplate() {
  const player = usePlayer();
  const { track, playing, toggle, skip, seek, engine } = player;
  const { album } = track;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>({ kind: "all" });
  const [mini, setMini] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLElement>(null);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (target.closest("input")) {
        if (event.key === "Escape") target.blur();
        return;
      }
      if (event.key === "/") search.current?.focus();
      else if (event.key === " " && !target.closest("button,a")) toggle();
      else if (event.key === "ArrowRight") seek(engine.time + 5);
      else if (event.key === "ArrowLeft") seek(engine.time - 5);
      else if (event.key.toLowerCase() === "n") skip();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [engine, seek, skip, toggle]);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setMini(!entry.isIntersecting), { rootMargin: "-80px 0px 0px" });
    watch.observe(top.current!);
    return () => watch.disconnect();
  }, []);

  const toSongs = () => document.getElementById("songs")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <TemplatePage
      name="Halfspeed"
      fonts={["Anybody:wdth,wght@50..150,100..900", "Hanken+Grotesk:wght@400..700"]}
      scheme={["moon", "marbles", "candles", "matches"].includes(album.id) ? "dark" : "light"}
      className="hs font-[Hanken_Grotesk,sans-serif]"
      theme={{
        "--paper": album.paper,
        "--ink": album.ink,
        "--mark": album.mark,
        "--background": "var(--paper)",
        "--foreground": "var(--ink)",
        "--border": "color-mix(in oklab, var(--ink) 24%, transparent)",
        "--wash": "color-mix(in oklab, var(--ink) 11%, transparent)",
      }}
    >
      <style>{CSS}</style>

      {/* phones: the player follows you down the page */}
      <div inert={!mini} className={cn("fixed inset-x-0 top-0 z-50 flex items-center gap-3 bg-[var(--foreground)] py-2 pr-2 pl-3 text-[var(--background)] transition-transform duration-300 lg:hidden", !mini && "-translate-y-full")}>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <img src={cover(album)} alt="" className="size-11 shrink-0" />
          <span className="min-w-0 text-sm leading-snug"><span className="block truncate font-semibold">{track.title}</span><span className="block truncate">{album.artist}</span></span>
        </button>
        <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className="grid size-11 place-items-center">{playing ? <Pause className="fill-current" /> : <Play className="fill-current" />}</button>
        <button type="button" aria-label="Next song" onClick={skip} className="grid size-11 place-items-center"><SkipForward className="size-5 fill-current" /></button>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(21rem,25rem)_minmax(0,1fr)]">
        <aside ref={top} aria-label="Now playing" className="lg:sticky lg:top-0 lg:h-dvh lg:border-r-2 lg:border-current">
          <NowPlaying player={player} />
        </aside>

        <main className="min-w-0 border-t-2 border-current lg:border-t-0">
          <header className="flex flex-col gap-4 px-5 pt-5 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-[Anybody,sans-serif] text-xl font-black" style={{ fontStretch: "140%" }}>Halfspeed</h1>
              <p className="mt-0.5 text-sm">{TRACKS.length} songs, all played live by your browser. There are no audio files.</p>
            </div>
            <label className="flex h-12 w-full items-center gap-2.5 rounded-full px-4 ring-2 ring-current ring-inset focus-within:bg-[var(--wash)] md:w-72">
              <Search className="size-5 shrink-0" />
              <span className="sr-only">Search songs</span>
              <input
                ref={search}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  if (event.target.value && filter.kind !== "all") setFilter({ kind: "all" });
                }}
                onKeyDown={(event) => event.key === "Enter" && toSongs()}
                placeholder="Song, artist or genre"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-current placeholder:opacity-70"
              />
              {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="-mr-2 grid size-9 place-items-center"><X className="size-4" /></button>}
            </label>
          </header>

          {!query && <Shelf player={player} onOpen={(next) => { setFilter({ kind: "album", album: next }); requestAnimationFrame(toSongs); }} />}
          <div className={query ? "mt-6" : ""}>
            <Songs player={player} query={query} onClearQuery={() => setQuery("")} filter={filter} onFilter={setFilter} />
          </div>

          <footer className="border-t-2 border-current px-5 pt-8 pb-28 text-sm sm:px-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h2 className="text-base font-semibold">Where the music comes from</h2>
                <p className="mt-2 max-w-[52ch] leading-relaxed">Each song has a number. The page turns that number into chords, a bass line, drums and a tune, then plays them with the Web Audio API. The same number always gives the same song. The artists are made up and the covers were modelled in Blender.</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] content-start gap-x-5 gap-y-1.5 max-md:hidden">
                {[["Space", "Play or pause"], ["← →", "Jump five seconds"], ["N", "Next song"], ["/", "Search"]].map(([key, does]) => (
                  <div key={key} className="contents"><dt className="font-semibold">{key}</dt><dd>{does}</dd></div>
                ))}
              </dl>
            </div>
          </footer>
        </main>
      </div>
    </TemplatePage>
  );
}
