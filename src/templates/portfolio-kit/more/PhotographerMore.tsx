import { useState } from "react";
import { cn } from "@/lib/cn";
import { photo } from "../../shared/photo";
import { T } from "../kit";

const DAY = [
  { file: "dawn-sea", time: "05:50", by: "Kelly Sikkema", text: "I was on the sand before the birds were. For ten minutes the sea and the sky were the same thing.", box: "lg:col-span-8", ratio: "aspect-[16/9]" },
  { file: "cliff-village", time: "09:20", by: "Chris Adams", text: "Six white houses. A woman came out of the third one with a coffee and did not ask what I was doing.", box: "lg:col-span-5 lg:col-start-8", ratio: "aspect-[4/3]" },
  { file: "red-boat", time: "13:00", by: "Anton Sulsky", text: "The boat had turned right round its anchor by the time I climbed down.", box: "lg:col-span-7", ratio: "aspect-[3/2]" },
  { file: "harbour-steps", time: "16:45", by: "Elisabetta Foco", text: "Two strangers on one stair. I waited forty minutes for a third, who never came.", box: "lg:col-span-5", ratio: "aspect-[4/5]" },
  { file: "surf-rocks", time: "20:10", by: "Angelina Odemchuk", text: "The last light went behind the rock and I had one frame left.", box: "lg:col-span-12", ratio: "aspect-[21/9] max-md:aspect-[4/3]" },
];
export function Story() {
  return (
    <section className="px-5 py-20 sm:px-8 lg:py-32">
      <T k="story" as="h2" className="block max-w-[14ch] text-[clamp(2.6rem,7vw,7rem)] leading-[0.95] font-bold tracking-[-0.045em]">One day on the coast</T>
      <div className="mt-14 grid gap-x-6 gap-y-14 lg:mt-20 lg:grid-cols-12 lg:gap-y-24">
        {DAY.map((frame, i) => (
          <figure key={frame.file} className={frame.box}>
            <img src={photo(frame.file)} alt="" loading="lazy" className={cn("w-full object-cover", frame.ratio)} />
            <figcaption className="mt-4 flex gap-6 text-lg leading-snug">
              <span className="text-2xl font-bold text-[var(--accent)]">{frame.time}</span>
              <span className="max-w-[44ch]"><T k={`day${i}`}>{frame.text}</T><span className="mt-1.5 block text-sm text-white/70">Sample photo by {frame.by}</span></span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const SIZES = [
  { name: "30 × 20 cm", w: 30, h: 20, price: 60 },
  { name: "60 × 40 cm", w: 60, h: 40, price: 140 },
  { name: "120 × 80 cm", w: 120, h: 80, price: 380 },
];
const FRAMES = [["No frame", "transparent", 0], ["Black", "#141414", 45], ["Oak", "#b88952", 60], ["White", "#f5f4f0", 45]] as const;
const WALLS = [["Plaster", "#d9d4cb"], ["Green", "#4d6a5a"], ["Blue", "#2f4a68"], ["Brick red", "#93452f"]] as const;
const PRINTS = ["lighthouse", "red-boat", "two-cars", "pier-rails", "coloured-street"];

/** Everything on the wall shares one scale, so the print next to the chair is the size it would be. */
export function OnTheWall() {
  const [size, setSize] = useState(1);
  const [frame, setFrame] = useState(2);
  const [wall, setWall] = useState(1);
  const [print, setPrint] = useState(0);
  const { w, h, price, name } = SIZES[size];
  const unit = "calc(100cqw / 300)";
  const row = "flex flex-wrap gap-1.5";
  const pill = "h-11 px-4 font-semibold ring-1 ring-white/40 ring-inset aria-pressed:bg-white aria-pressed:text-black";
  return (
    <section>
      <div className="@container relative h-[62cqw] max-h-[88vh] min-h-80 w-full overflow-hidden transition-colors duration-500" style={{ background: WALLS[wall][1], containerType: "inline-size", height: "min(56vw, 88vh)" }}>
        <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[#7a5a3c]"><div className="h-[9%] bg-[#efeae0]" /></div>
        <div className="absolute top-[42%] left-1/2 -translate-1/2 bg-white shadow-[0_1.4cqw_2.6cqw_-0.8cqw_rgb(0_0_0/.55)] transition-[width,height,border-width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ width: `calc(${w} * ${unit})`, height: `calc(${h} * ${unit})`, boxSizing: "content-box", border: `calc(${FRAMES[frame][2] ? 2.6 : 0} * ${unit}) solid ${FRAMES[frame][1]}` }}>
          <img src={photo(PRINTS[print])} alt="" className="size-full object-cover" />
        </div>
        {/* an armchair, 80 cm wide, for scale */}
        <svg viewBox="0 0 80 84" aria-hidden="true" className="absolute bottom-[9%] left-[13%] overflow-visible" style={{ width: `calc(80 * ${unit})` }}>
          <path d="M14 78v6M66 78v6" stroke="#2b1b10" strokeWidth="4" /><rect x="10" y="4" width="60" height="54" rx="13" fill="#c9622f" /><rect x="12" y="44" width="56" height="20" rx="6" fill="#dd7440" /><rect x="8" y="58" width="64" height="21" rx="5" fill="#b55426" /><rect x="0" y="34" width="17" height="45" rx="8" fill="#c9622f" /><rect x="63" y="34" width="17" height="45" rx="8" fill="#c9622f" />
        </svg>
      </div>
      <div className="grid gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:py-20">
        <div>
          <T k="wall" as="h2" className="block text-4xl leading-none font-bold tracking-[-0.035em] lg:text-6xl">See a print at its real size</T>
          <p aria-live="polite" className="mt-5 text-2xl font-semibold">{name}, {FRAMES[frame][0].toLowerCase()}{frame ? " frame" : ""}: €{price + FRAMES[frame][2] * (size + 1)}</p>
          <p className="mt-2 max-w-[42ch]">The chair is 80 cm wide and drawn to the same scale as the print.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><p className="mb-2 font-semibold">Size</p><div className={row}>{SIZES.map((item, i) => <button key={item.name} type="button" aria-pressed={i === size} onClick={() => setSize(i)} className={pill}>{item.name}</button>)}</div></div>
          <div><p className="mb-2 font-semibold">Frame</p><div className={row}>{FRAMES.map(([label], i) => <button key={label} type="button" aria-pressed={i === frame} onClick={() => setFrame(i)} className={pill}>{label}</button>)}</div></div>
          <div><p className="mb-2 font-semibold">Picture</p><div className={row}>{PRINTS.map((file, i) => <button key={file} type="button" aria-label={file.replace("-", " ")} aria-pressed={i === print} onClick={() => setPrint(i)} className="outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-white"><img src={photo(file)} alt="" loading="lazy" className="h-14 w-20 object-cover" /></button>)}</div></div>
          <div><p className="mb-2 font-semibold">Wall</p><div className={row}>{WALLS.map(([label, colour], i) => <button key={label} type="button" aria-label={label} aria-pressed={i === wall} onClick={() => setWall(i)} className="size-14 outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-white" style={{ background: colour }} />)}</div></div>
        </div>
      </div>
    </section>
  );
}

const SHOWN = [["2026", "Low Tide", "Book, 96 pages", "Pier Press"], ["2025", "Parked", "Exhibition", "Hall 4, Bristol"], ["2025", "The Fishing Year", "Magazine story, 14 pages", "Northerly"], ["2024", "Washing Day", "Exhibition", "Casa Blu, Venice"], ["2023", "Forty Doors", "Book, 64 pages", "Pier Press"]];
export function Shown() {
  return (
    <section className="grid gap-12 bg-[var(--accent)] px-5 py-20 text-[var(--on-accent)] sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-28">
      <div>
        <T k="shown" as="h2" className="block text-5xl leading-none font-bold tracking-[-0.04em] lg:text-7xl">Books and shows</T>
        <T k="showntext" as="p" className="mt-6 max-w-[36ch] text-lg leading-relaxed font-medium">I shoot with one camera and one lens, and I walk. If you need a person who can wait, I am available for stories of a day or a month.</T>
      </div>
      <ul className="self-end">
        {SHOWN.map(([year, title, kind, where], i) => (
          <li key={title} className="grid grid-cols-[4rem_1fr] gap-x-4 border-t-2 border-current py-4 text-lg md:grid-cols-[5rem_1fr_1.2fr]">
            <span className="tabular-nums">{year}</span><span className="text-2xl font-bold tracking-[-0.02em]"><T k={`shown${i}`}>{title}</T></span><span className="max-md:col-start-2">{kind}, {where}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
