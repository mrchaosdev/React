import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { Engine } from "../halfspeed/engine";
import { ALBUMS, albumTracks, clock, cover, type Track } from "../halfspeed/library";
import { Mail, T, useKit } from "./kit";

const RECORDS = ["planes", "dominoes", "pool"].map((id) => ALBUMS.find((album) => album.id === id)!);
const FIRST = albumTracks(RECORDS[0])[0];
const DATES = [
  ["23 Jan", "Leeds", "Brudenell Back Room", "Tickets"], ["24 Jan", "Glasgow", "The Glue Factory", "Tickets"], ["30 Jan", "Utrecht", "Kantine", "Sold out"], ["31 Jan", "Cologne", "Halle Nord", "Tickets"], ["6 Feb", "Lyon", "Le Petit Four", "Tickets"], ["7 Feb", "Turin", "Officina 12", "Free entry"],
];
const KEYS = ["A", "S", "D", "F", "G", "H", "J", "K"];
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

/** Each letter listens to its own slice of the sound. */
function LiveName({ engine, playing }: { engine: Engine; playing: boolean }) {
  const { text, editing } = useKit();
  const line = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (editing) return;
    const letters = [...line.current!.querySelectorAll<HTMLElement>("i")];
    if (!playing || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const letter of letters) letter.style.transform = "";
      return;
    }
    let raf = 0;
    const data = new Uint8Array(128);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      engine.analyser?.getByteFrequencyData(data);
      for (const [i, letter] of letters.entries()) {
        const share = i / Math.max(1, letters.length - 1);
        const bin = Math.round(1 + share ** 1.8 * 46);
        letter.style.transform = `scaleY(${(0.62 + (data[bin] / 255) * (0.75 + share * 0.9)).toFixed(3)})`;
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [editing, engine, playing, text.name]);
  const style = "block px-3 text-center font-[Bowlby_One,sans-serif] text-[12vw] leading-none tracking-[-0.05em] whitespace-nowrap uppercase sm:px-6";
  if (editing) return <T k="name" as="h1" className={style} />;
  return <h1 ref={line} aria-label={text.name} className={style}>{[...text.name].map((letter, i) => <i key={i} aria-hidden="true" className="inline-block origin-bottom not-italic transition-transform duration-75">{letter === " " ? "\u00a0" : letter}</i>)}</h1>;
}

/** Eight notes that fit the song, on the keyboard or under your thumb. */
function Pads({ root }: { root: number }) {
  const context = useRef<AudioContext>(null);
  const [down, setDown] = useState<number[]>([]);
  const hit = useCallback((i: number) => {
    const audio = (context.current ??= new AudioContext());
    void audio.resume();
    const at = audio.currentTime;
    const pitch = 440 * 2 ** ((root + 12 + SCALE[i] - 69) / 12);
    const out = new GainNode(audio, { gain: 0 });
    out.gain.linearRampToValueAtTime(0.22, at + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0005, at + 0.9);
    const echo = new DelayNode(audio, { delayTime: 0.24 });
    out.connect(audio.destination);
    out.connect(echo).connect(new GainNode(audio, { gain: 0.3 })).connect(audio.destination);
    for (const [type, times] of [["triangle", 1], ["sine", 2]] as const) {
      const osc = new OscillatorNode(audio, { type, frequency: pitch * times });
      osc.connect(out);
      osc.start(at);
      osc.stop(at + 1);
    }
    setDown((all) => [...all, i]);
    window.setTimeout(() => setDown((all) => all.slice(1)), 170);
  }, [root]);
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest("input,[contenteditable]")) return;
      const i = KEYS.indexOf(event.key.toUpperCase());
      if (i >= 0) hit(i);
    };
    window.addEventListener("keydown", press);
    return () => {
      window.removeEventListener("keydown", press);
      void context.current?.close();
      context.current = null;
    };
  }, [hit]);
  return (
    <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
      {KEYS.map((key, i) => <button key={key} type="button" aria-label={`Note ${i + 1}`} onPointerDown={() => hit(i)} onKeyDown={(event) => event.key === "Enter" && hit(i)} className={cn("flex h-32 touch-manipulation items-end p-3 text-2xl font-bold transition-[background-color,transform] duration-100 select-none lg:h-64", down.includes(i) ? "translate-y-1.5 bg-[var(--background)] text-[var(--foreground)]" : "bg-white text-black")}>{key}</button>)}
    </div>
  );
}

export function Musician() {
  const [engine] = useState(() => new Engine());
  const [track, setTrack] = useState<Track>(FIRST);
  const [playing, setPlaying] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);

  const start = useCallback((next: Track) => {
    engine.load(next);
    engine.play();
    setTrack(next);
    setPlaying(true);
  }, [engine]);
  const toggle = (next: Track) => {
    if (next.id !== track.id) start(next);
    else if (engine.playing) {
      engine.pause();
      setPlaying(false);
    } else {
      if (engine.time === 0) engine.load(next);
      engine.play();
      setPlaying(true);
    }
  };
  useEffect(() => {
    engine.onEnd = () => {
      const list = RECORDS.flatMap(albumTracks);
      start(list[(list.findIndex((item) => item.id === track.id) + 1) % list.length]);
    };
  }, [engine, start, track]);
  useEffect(() => () => engine.close(), [engine]);
  useEffect(() => {
    const timer = window.setInterval(() => { bar.current!.style.scale = `${engine.time / track.seconds} 1`; }, 200);
    return () => window.clearInterval(timer);
  }, [engine, track]);

  const big = "font-[Bowlby_One,sans-serif] uppercase tracking-[-0.03em] text-[clamp(2.2rem,6.6vw,7rem)] leading-[1]";
  return (
    <div className="font-[Hanken_Grotesk,sans-serif]">
      <section className="flex min-h-[calc(100dvh-3.5rem)] flex-col justify-between overflow-hidden pt-8 pb-20">
        <div className="flex flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row">
          <T k="intro" as="p" className="max-w-[34ch] text-2xl leading-tight font-semibold" />
          <p className="text-lg font-semibold md:text-right">New record: {RECORDS[0].title}<br />Next show: 23 January, Leeds</p>
        </div>
        <LiveName engine={engine} playing={playing} />
        <div className="px-5 sm:px-8">
          <button type="button" onClick={() => toggle(track)} className="relative flex w-full items-center gap-5 overflow-hidden bg-[var(--foreground)] p-4 text-left text-[var(--background)] lg:p-5">
            <span ref={bar} aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-white/15" />
            <img src={cover(track.album)} alt="" className="relative size-16 lg:size-24" />
            <span className="relative min-w-0 flex-1"><span className="block truncate text-2xl font-bold lg:text-4xl">{track.title}</span><span>{track.album.title}, {clock(track.seconds)}</span></span>
            <span className="relative grid size-14 shrink-0 place-items-center">{playing ? <Pause className="size-10 fill-current" /> : <Play className="size-10 fill-current" />}<span className="sr-only">{playing ? "Pause" : "Play"}</span></span>
          </button>
        </div>
      </section>

      <section className="bg-white px-5 py-20 text-black sm:px-8 lg:py-28">
        <T k="records" as="h2" className={cn(big, "block")}>Three records</T>
        <div className="mt-12 space-y-14 lg:space-y-20">
          {RECORDS.map((album, i) => (
            <article key={album.id} className="grid gap-6 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-12">
              <img src={cover(album)} alt={album.alt} loading="lazy" width={1000} height={1000} className="w-full" />
              <div className="flex flex-col justify-between gap-6">
                <div><h3 className="text-4xl font-bold tracking-[-0.03em] lg:text-6xl">{album.title}</h3><T k={`record${i}`} as="p" className="mt-3 max-w-[46ch] text-lg leading-relaxed">{["Written on trains between shows. Quick, bright and best with the window open.", "Four long ones for the end of the night. The kick drum is a cardboard box.", "Made in a week when the studio had no heating. You can hear the coats."][i]}</T></div>
                <ol className="border-t-2 border-black">
                  {albumTracks(album).map((item) => {
                    const on = item.id === track.id;
                    return <li key={item.id} className="border-b-2 border-black"><button type="button" onClick={() => toggle(item)} aria-label={`${on && playing ? "Pause" : "Play"} ${item.title}`} className={cn("flex w-full items-center gap-4 py-3 text-left text-xl font-semibold transition-[padding,background-color] duration-200", on ? "bg-[var(--background)] px-4" : "hover:px-4 hover:bg-black/5")}>{on && playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}<span className="flex-1">{item.title}</span><span className="tabular-nums">{clock(item.seconds)}</span></button></li>;
                  })}
                </ol>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <T k="tour" as="h2" className={cn(big, "block")}>On the road</T>
        <table className="mt-10 w-full text-left text-xl lg:text-3xl">
          <thead className="sr-only"><tr><th>Date</th><th>City</th><th>Place</th><th>Tickets</th></tr></thead>
          <tbody>{DATES.map(([date, city, place, ticket], i) => <tr key={date} className="border-t-4 border-current *:py-4 *:pr-4 last:border-b-4"><td className="w-24 whitespace-nowrap lg:w-44">{date}</td><th scope="row" className="font-bold"><T k={`tour${i}`}>{city}</T></th><td className="max-md:hidden"><T k={`tour${i}place`}>{place}</T></td><td className={cn("text-right text-base font-bold lg:text-xl", ticket === "Sold out" && "line-through")}>{ticket}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="bg-[var(--accent)] px-5 py-20 text-[var(--on-accent)] sm:px-8 lg:py-28">
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <T k="pads" as="h2" className={cn(big, "block max-w-[9ch]")}>Play along</T>
          <T k="padstext" as="p" className="max-w-[38ch] text-lg leading-relaxed">Start a song, then press A to K on your keyboard or tap here. The notes are picked to fit, so you cannot get it wrong.</T>
        </div>
        <Pads root={track.album.root} />
      </section>

      <section className="grid grid-cols-1 gap-12 bg-[var(--foreground)] px-5 pt-20 pb-32 text-[var(--background)] sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:pt-28">
        <T k="about" as="p" className="text-[clamp(1.7rem,3.4vw,3.2rem)] leading-[1.15] font-semibold tracking-[-0.03em]" />
        <div className="self-end text-xl">
          <T k="book" as="p" className="block font-semibold">For shows, remixes and film music:</T>
          <p className="mt-2 text-2xl font-bold sm:text-3xl"><Mail className="underline decoration-3 underline-offset-8" /></p>
        </div>
      </section>
    </div>
  );
}
