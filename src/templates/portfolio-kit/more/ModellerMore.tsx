import { useState } from "react";
import { cn } from "@/lib/cn";
import { T } from "../kit";

const base = `${import.meta.env.BASE_URL}images/`;
const STILLS = [
  { src: "films/salt", name: "Salt", what: "Film still", box: "md:col-span-7", ratio: "aspect-[3/2]" },
  { src: "covers/marbles", name: "Cat’s Eye", what: "Glass study", box: "md:col-span-5", ratio: "aspect-square" },
  { src: "films/orchard", name: "The Orchard", what: "Film still", box: "md:col-span-5", ratio: "aspect-[4/5]" },
  { src: "cinema/012", name: "The Meridian", what: "Cinema front", box: "md:col-span-7", ratio: "aspect-[16/10]" },
  { src: "covers/candles", name: "Power Cut", what: "Forty small lights", box: "md:col-span-4", ratio: "aspect-square" },
  { src: "films/long-way-down", name: "The Long Way Down", what: "Stairs, one repeating step", box: "md:col-span-8", ratio: "aspect-[2/1]" },
];
export function Stills() {
  return (
    <section className="px-5 py-20 sm:px-8 lg:py-28">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <T k="stills" as="h2" className="block text-5xl leading-none font-semibold tracking-[-0.05em] lg:text-7xl">Still pictures</T>
        <T k="stillstext" as="p" className="max-w-[38ch] leading-relaxed">Everything here is modelled and lit in Blender. There are no photographs and no bought models.</T>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-12">
        {STILLS.map((item, i) => (
          <figure key={item.src} className={cn("group relative overflow-hidden", item.box)}>
            <img src={`${base}${item.src}.webp`} alt={`${item.name}, a 3D render`} loading="lazy" className={cn("size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]", item.ratio)} />
            <figcaption className="absolute bottom-0 left-0 bg-[var(--background)] pt-2 pr-4 font-medium"><T k={`still${i}`}>{item.name}</T>, {item.what.toLowerCase()}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** One house rendered every half hour from 06:00 to midnight. Drag to pass the time. */
export function Hours() {
  const [frame, setFrame] = useState(14);
  const hour = 6 + frame / 2;
  const light = Math.min(1, Math.max(0, Math.sin(((hour - 6) / 14.5) * Math.PI)) * 1.6);
  const label = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;
  return (
    <section style={{ background: `color-mix(in oklab, #cfe4f0 ${light * 100}%, #151b33)`, color: light > 0.42 ? "#10151c" : "#fff" }} className="grid items-center gap-8 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:py-24">
      <div>
        <T k="hours" as="h2" className="block text-4xl leading-[1.02] font-semibold tracking-[-0.045em] lg:text-6xl">The same house at every hour</T>
        <T k="hourstext" as="p" className="mt-5 max-w-[36ch] leading-relaxed">I set the sun once and render the whole day. The client picks the hour later, and nobody has to pay for a new picture.</T>
        <label className="mt-8 block text-5xl font-semibold tracking-[-0.04em] tabular-nums lg:text-7xl">{label}<input type="range" min={0} max={36} value={frame} aria-label="Time of day" aria-valuetext={label} onChange={(event) => setFrame(Number(event.target.value))} className="mt-3 block h-10 w-full max-w-md accent-current" /></label>
      </div>
      <div className="relative">
        {Array.from({ length: 37 }, (_, i) => <img key={i} src={`${base}house/${String(i).padStart(2, "0")}.webp`} alt={i === frame ? `The house at ${label}` : ""} loading="lazy" className={cn("w-full", i !== frame && "invisible absolute inset-0")} />)}
      </div>
    </section>
  );
}

const FILES = [["Web", "GLB, compressed", "under 1 MB"], ["Film and print", "Blender file, EXR", "as big as you need"], ["Shops", "White background, 8 angles", "2,400 px"], ["AR on phones", "USDZ and GLB", "real size in cm"]];
export function Files() {
  return (
    <section className="bg-[var(--accent)] px-5 py-20 text-[var(--on-accent)] sm:px-8 lg:py-28">
      <T k="files" as="h2" className="block text-4xl leading-none font-semibold tracking-[-0.045em] lg:text-6xl">What you get</T>
      <table className="mt-10 w-full text-left text-lg lg:text-2xl">
        <thead className="sr-only"><tr><th>For</th><th>File</th><th>Size</th></tr></thead>
        <tbody>{FILES.map(([use, file, size], i) => <tr key={use} className="border-t-2 border-current *:py-5 *:pr-4 *:align-baseline"><th scope="row" className="font-semibold"><T k={`file${i}`}>{use}</T></th><td><T k={`file${i}type`}>{file}</T></td><td className="text-right max-sm:hidden"><T k={`file${i}size`}>{size}</T></td></tr>)}</tbody>
      </table>
    </section>
  );
}
