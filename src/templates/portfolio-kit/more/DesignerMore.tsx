import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { T } from "../kit";

const base = import.meta.env.BASE_URL;
const PLATES = [
  { name: "Cyan", ink: "#00a5d8" },
  { name: "Magenta", ink: "#e0217c" },
  { name: "Yellow", ink: "#ffd800" },
  { name: "Black", ink: "#1a1a1a" },
];
const SHEETS = ["clementine", "cups", "marbles", "matches"];

/** Splits a cover into its four printing plates and lays the chosen ones back on white paper, slightly out of line if you like. */
export function Separations() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState([true, true, true, true]);
  const [slip, setSlip] = useState(0);
  const [sheet, setSheet] = useState(0);
  const [plates, setPlates] = useState<HTMLCanvasElement[]>([]);

  useEffect(() => {
    let live = true;
    const image = new Image();
    image.src = `${base}images/covers/${SHEETS[sheet]}.webp`;
    void image.decode().then(() => {
      if (!live) return;
      const size = 720;
      const source = document.createElement("canvas");
      source.width = source.height = size;
      const pen = source.getContext("2d", { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0, size, size);
      const { data } = pen.getImageData(0, 0, size, size);
      const made = PLATES.map(() => new ImageData(size, size));
      const inks = [[0, 165, 216], [224, 33, 124], [255, 216, 0], [26, 26, 26]];
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
        const k = 1 - Math.max(r, g, b);
        const left = 1 - k || 1;
        const amounts = [(1 - r - k) / left, (1 - g - k) / left, (1 - b - k) / left, k];
        for (let p = 0; p < 4; p++) {
          made[p].data.set(inks[p], i);
          made[p].data[i + 3] = amounts[p] * 255;
        }
      }
      setPlates(made.map((plate) => {
        const out = document.createElement("canvas");
        out.width = out.height = size;
        out.getContext("2d")!.putImageData(plate, 0, 0);
        return out;
      }));
    }, () => {});
    return () => {
      live = false;
    };
  }, [sheet]);

  useEffect(() => {
    const pen = canvas.current!.getContext("2d")!;
    pen.globalCompositeOperation = "source-over";
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, 720, 720);
    pen.globalCompositeOperation = "multiply";
    const shift = [[-1, -0.6], [1, 0.4], [0.3, -1], [0, 0]];
    for (const [i, plate] of plates.entries()) if (on[i]) pen.drawImage(plate, shift[i][0] * slip, shift[i][1] * slip);
  }, [on, plates, slip]);

  return (
    <section className="grid gap-10 bg-white px-5 py-20 text-[#111] sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:py-28">
      <div className="lg:order-2">
        <canvas ref={canvas} width={720} height={720} role="img" aria-label="A record sleeve built up from its printing plates" className="w-full" />
        <div className="mt-3 flex gap-2">
          {SHEETS.map((name, i) => <button key={name} type="button" aria-label={`Print the ${name} sleeve`} aria-pressed={i === sheet} onClick={() => setSheet(i)} className="w-16 outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-black"><img src={`${base}images/covers/${name}.webp`} alt="" loading="lazy" /></button>)}
        </div>
      </div>
      <div>
        <T k="print" as="h2" className="block [font-family:Big_Shoulders_Display,sans-serif] text-[clamp(3.6rem,8vw,8rem)] leading-[0.84] text-balance uppercase">See it as the printer sees it</T>
        <T k="printtext" as="p" className="mt-6 max-w-[38ch] text-xl leading-snug font-medium">Every sleeve is four sheets of ink on top of each other. Take one off, or let the paper slip, and you see why I stand next to the press.</T>
        <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          {PLATES.map((plate, i) => (
            <button key={plate.name} type="button" aria-pressed={on[i]} onClick={() => setOn((all) => all.map((value, j) => (i === j ? !value : value)))} className={cn("flex h-20 items-end p-3 text-left text-xl font-bold transition-colors", !on[i] && "ring-2 ring-black/25 ring-inset")} style={on[i] ? { background: plate.ink, color: i === 2 ? "#111" : "#fff" } : undefined}>{plate.name}</button>
          ))}
        </div>
        <label className="mt-7 block text-lg font-bold">Paper slip: {slip / 10} mm<input type="range" min={0} max={20} value={slip} onChange={(event) => setSlip(Number(event.target.value))} className="mt-1 block h-10 w-full max-w-md accent-black" /></label>
      </div>
    </section>
  );
}

const INDEX = [
  ["2026", "Strike Anywhere", "Record sleeve", "Kiln", "covers/matches"],
  ["2026", "After You", "Record sleeve", "Tall Order", "covers/dominoes"],
  ["2026", "Power Cut", "Record sleeve", "Choir of One", "covers/candles"],
  ["2025", "Seed labels", "Packaging", "Row & Furrow", "objects/printer"],
  ["2025", "Fold Here", "Record sleeve", "Paper Round", "covers/planes"],
  ["2025", "One Blue Orange", "Record sleeve", "Paloma Field", "covers/clementine"],
  ["2024", "Bus clock", "Product", "Tick Transit", "objects/bus"],
  ["2024", "No Lifeguard", "Record sleeve", "Deep End", "covers/pool"],
  ["2023", "Cat’s Eye", "Record sleeve", "Ines Okafor", "covers/marbles"],
  ["2023", "Ladder Included", "Record sleeve", "Night Bus", "covers/moon"],
];

/** The full list. The picture under your pointer comes along with it. */
export function WorkIndex() {
  const [at, setAt] = useState(-1);
  const float = useRef<HTMLDivElement>(null);
  return (
    <section className="relative px-5 py-20 sm:px-8 lg:py-28" onPointerMove={(event) => { if (float.current) float.current.style.translate = `${event.clientX}px ${event.clientY}px`; }} onPointerLeave={() => setAt(-1)}>
      <T k="index" as="h2" className="block [font-family:Big_Shoulders_Display,sans-serif] text-[clamp(3.6rem,8vw,8rem)] leading-[0.84] uppercase">Everything since 2023</T>
      <ul className="mt-10 border-t-4 border-current">
        {INDEX.map(([year, name, kind, client, src], i) => (
          <li key={name} onPointerEnter={(event) => event.pointerType === "mouse" && setAt(i)} className={cn("grid grid-cols-[4rem_1fr_auto] items-center gap-4 border-b-2 border-current py-3 text-xl font-semibold transition-opacity lg:grid-cols-[8rem_1.4fr_1fr_1fr] lg:text-3xl", at >= 0 && at !== i && "opacity-45")}>
            <span className="tabular-nums">{year}</span><span className="font-bold">{name}</span><span className="max-lg:hidden">{kind}</span><span className="max-lg:hidden">{client}</span>
            <img src={`${base}images/${src}.webp`} alt="" loading="lazy" className="size-14 object-cover lg:hidden" />
          </li>
        ))}
      </ul>
      <div ref={float} aria-hidden="true" className={cn("pointer-events-none fixed top-0 left-0 z-40 max-lg:hidden", at < 0 && "invisible")}>
        <div className="size-72 -translate-x-1/2 -translate-y-[108%] overflow-hidden shadow-2xl">
          {INDEX.map(([, name, , , src], i) => <img key={name} src={`${base}images/${src}.webp`} alt="" loading="lazy" className={cn("absolute inset-0 size-full object-cover", i !== at && "invisible")} />)}
        </div>
      </div>
    </section>
  );
}

const JOBS = [
  ["Record sleeve", "Front, back, spine and labels", "3 weeks", "from €900"],
  ["Poster", "One idea, ready for offset or screen print", "10 days", "from €450"],
  ["Packaging", "Box, bottle or bag, with a dummy you can hold", "5 weeks", "from €2,400"],
  ["Standing at the press", "I come to the printer and check the first sheets", "1 day", "€350"],
];
export function Prices() {
  return (
    <section className="bg-[#111] px-5 py-20 text-white sm:px-8 lg:py-28">
      <T k="prices" as="h2" className="block [font-family:Big_Shoulders_Display,sans-serif] text-[clamp(3.6rem,8vw,8rem)] leading-[0.84] uppercase">What it costs</T>
      <dl className="mt-12">
        {JOBS.map(([name, text, time, price], i) => (
          <div key={name} className="grid gap-x-8 gap-y-1 border-t border-white/35 py-6 text-xl md:grid-cols-[1.2fr_1.6fr_8rem_9rem] md:items-baseline">
            <dt className="text-3xl font-bold lg:text-4xl"><T k={`price${i}`}>{name}</T></dt>
            <dd><T k={`price${i}text`}>{text}</T></dd><dd className="text-white/75">{time}</dd><dd className="font-bold md:text-right"><T k={`price${i}cost`}>{price}</T></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
