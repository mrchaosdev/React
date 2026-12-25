import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { Drawing } from "./Drawings";
import { House3D, daylight, type Look } from "./House3D";
import { CUT, FLOORS, TOTAL, area, type Sheet } from "./home";
import { Mail, T } from "./kit";

/** What the model does for each button under it. */
const VIEWS: { name: string; look: Look }[] = [
  { name: "Whole house", look: { first: 0, roof: 0, turn: 32, tilt: 16, far: 41, at: [5.2, 2.6, 2.1] } },
  { name: "Lift the roof", look: { first: 0, roof: 3.4, turn: 24, tilt: 34, far: 47, at: [5.3, 3, 3.4] } },
  { name: "Take it apart", look: { first: 3.4, roof: 6.8, turn: 28, tilt: 24, far: 56, at: [5.3, 3, 4.8] } },
  { name: "Cut it open", look: { first: 0, roof: 0, cut: CUT, turn: 66, tilt: 15, far: 38, at: [3.2, 3.2, 2.4] } },
];
const SHEETS: { id: Sheet; name: string; look: Look }[] = [
  { id: "ground", name: "Ground floor", look: { first: 16, roof: 18, turn: 0, tilt: 74, far: 27, at: [5.5, 3.1, 0.6] } },
  { id: "first", name: "First floor", look: { first: 0, roof: 16, turn: 0, tilt: 82, far: 29, at: [5.5, 3.2, 3.2] } },
  { id: "section", name: "Section A", look: { first: 0, roof: 0, cut: CUT, turn: 90, tilt: 5, far: 24, at: [3, 3.3, 3.6] } },
  { id: "south", name: "Garden side", look: { first: 0, roof: 0, turn: 0, tilt: 5, far: 32, at: [5.5, 0, 3.6] } },
  { id: "east", name: "East side", look: { first: 0, roof: 0, turn: 90, tilt: 5, far: 30, at: [11, 3.3, 3.6] } },
];

function DrawingSet({ accent }: { accent: string }) {
  const [at, setAt] = useState(0);
  const [room, setRoom] = useState(0);
  const { id, look } = SHEETS[at];
  const level = id === "ground" ? 0 : id === "first" ? 1 : -1;
  const chosen = level < 0 ? null : FLOORS[level].rooms[room];
  const view = useMemo<Look>(() => (level < 0 ? look : { ...look, room: { floor: level, index: room } }), [level, look, room]);
  return (
    <section className="border-t border-current pt-16 lg:pt-24">
      <div className="flex flex-col justify-between gap-7 px-5 sm:px-8 lg:flex-row lg:items-end">
        <T k="plan" as="h2" className="block max-w-[15ch] text-4xl leading-[1.02] font-medium tracking-[-0.045em] lg:text-7xl">The drawings and the model are one house</T>
        <div role="group" aria-label="Drawing" className="flex flex-wrap">{SHEETS.map((item, i) => <button key={item.id} type="button" aria-pressed={i === at} onClick={() => { setAt(i); setRoom(0); }} className="h-12 px-4 font-medium ring-1 ring-current ring-inset aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)] lg:px-5">{item.name}</button>)}</div>
      </div>
      <div className="mt-10 grid border-y border-current lg:grid-cols-[1.25fr_1fr]">
        <div key={id} tabIndex={0} role="group" aria-label={SHEETS[at].name} className="flex items-center overflow-x-auto bg-[var(--sheet)] p-3 sm:p-6 lg:min-h-[44rem]"><div className="w-full shrink-0 max-md:w-[46rem]"><Drawing sheet={id} room={room} onRoom={setRoom} /></div></div>
        <div className="relative flex flex-col bg-[#c9d3d4] text-[#12171c]">
          <House3D look={view} hour={14.5} accent={accent} label={`3D model, ${SHEETS[at].name.toLowerCase()}`} className="h-[24rem] cursor-grab active:cursor-grabbing lg:h-auto lg:min-h-0 lg:flex-1" />
          <div aria-live="polite" className="min-h-44 bg-[var(--foreground)] p-5 text-[var(--background)] sm:p-7">
            {chosen ? <><p className="flex justify-between gap-5 text-2xl font-medium tracking-[-0.03em] lg:text-3xl"><span>{chosen.name}</span><span className="tabular-nums">{area(chosen).toFixed(1)} m²</span></p><p className="mt-3 max-w-[46ch] text-lg leading-relaxed">{chosen.note}</p></> : <p className="max-w-[40ch] text-xl leading-relaxed">{id === "section" ? "The line marked A on the plans shows where this is cut. Drag the model to look inside." : id === "south" ? "All the big windows are on this side. The overhang keeps the high summer sun off them." : "Narrow and tall, like the farm buildings along the same road."}</p>}
          </div>
        </div>
      </div>
      <p className="px-5 pt-5 text-lg sm:px-8">Press a room on the plan and the model shows it. {TOTAL.toFixed(0)} m² inside the walls.</p>
    </section>
  );
}

const HOMES = [
  { name: "Two Roofs", place: "Aarhus", year: 2025, size: "142 m²", text: "A house for two sisters who wanted to live together but not in the same house." },
  { name: "Barn No. 9", place: "Drenthe", year: 2024, size: "96 m²", text: "An old barn with a new box inside it. The box is warm, the barn is not, and that saved half the cost." },
  { name: "Low House", place: "Fanø", year: 2023, size: "118 m²", text: "Nothing on the island is taller than the dunes, so neither is this. The roof is planted with the same grass." },
  { name: "Library on the Corner", place: "Ghent", year: 2021, size: "410 m²", text: "Three floors of books and one very long table. The ground floor stays open when the library is shut." },
];
const STEPS = [["Talk and visit", 0, 1, "Free"], ["First drawings", 1, 2, "15%"], ["Permit", 3, 3, "20%"], ["Building drawings", 5, 3, "35%"], ["On site with the builder", 8, 8, "30%"]] as const;
const MATERIALS = ["Larch, left to go grey", "Lime plaster", "Clay tile", "Zinc", "Cork floor", "Linseed paint, green"];
const PHOTO = `${import.meta.env.BASE_URL}images/home/`;

export function Architect({ accent }: { accent: string }) {
  const [hour, setHour] = useState(16);
  const [view, setView] = useState(0);
  const [cut, setCut] = useState(CUT);
  const light = daylight(hour);
  const label = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;
  const look = useMemo<Look>(() => (view === 3 ? { ...VIEWS[3].look, cut } : VIEWS[view].look), [cut, view]);
  return (
    <div className="font-[Albert_Sans,sans-serif]">
      <section className="relative flex min-h-[calc(100dvh-3.5rem)] flex-col justify-between overflow-hidden transition-colors duration-500" style={{ background: `color-mix(in oklab, #c4d3d8 ${light * 100}%, #141b31)`, color: light > 0.5 ? "#12171c" : "#fff" }}>
        <div className="pointer-events-none relative z-10 flex flex-col justify-between gap-5 px-5 pt-7 sm:px-8 md:flex-row">
          <T k="name" as="h1" className="pointer-events-auto block text-[clamp(2.8rem,7.4vw,7.6rem)] leading-[0.9] font-medium tracking-[-0.06em]" />
          <T k="intro" as="p" className="pointer-events-auto max-w-[32ch] text-xl leading-snug" />
        </div>
        <House3D look={look} hour={hour} accent={accent} label={`3D model of a wooden house at ${label}`} className="cursor-grab max-lg:h-[24rem] active:cursor-grabbing lg:absolute lg:inset-0" />
        <div className="relative z-10 grid gap-x-10 gap-y-4 px-5 pb-24 sm:px-8 lg:grid-cols-[auto_1fr] lg:items-end">
          <div role="group" aria-label="Model" className="flex flex-wrap">{VIEWS.map((item, i) => <button key={item.name} type="button" aria-pressed={i === view} onClick={() => setView(i)} className="h-12 bg-white px-4 font-medium text-[#12171c] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)] max-sm:w-1/2">{item.name}</button>)}</div>
          <div className="grid gap-x-8 bg-white px-4 pt-2 text-[#12171c] sm:grid-flow-col">
            {view === 3 && <label className="font-medium">Cut at {cut.toFixed(1)} m<input type="range" min={0.6} max={10.6} step={0.1} value={cut} onChange={(event) => setCut(Number(event.target.value))} className="block h-9 w-full accent-current" /></label>}
            <label className="font-medium">Sun at <span className="tabular-nums">{label}</span><input type="range" min={5} max={22.5} step={0.25} value={hour} aria-valuetext={label} onChange={(event) => setHour(Number(event.target.value))} className="block h-9 w-full accent-current" /></label>
          </div>
        </div>
      </section>
      <DrawingSet accent={accent} />
      <section className="mt-16 lg:mt-24">
        <div className="grid gap-3 lg:grid-cols-[1.45fr_1fr]">
          <img src={`${PHOTO}living.webp`} alt="Living room with a green sofa and low sun on the floor" width={1600} height={1067} loading="lazy" className="size-full object-cover lg:row-span-2" />
          <img src={`${PHOTO}kitchen.webp`} alt="Kitchen table by the window" width={1600} height={1067} loading="lazy" className="size-full object-cover" />
          <img src={`${PHOTO}bedroom.webp`} alt="Bedroom under the sloping roof" width={1600} height={1067} loading="lazy" className="size-full object-cover" />
        </div>
        <T k="inside" as="p" className="block max-w-[44ch] px-5 py-8 text-2xl leading-snug sm:px-8 lg:text-3xl">The windows are placed for the hour each room is used: kitchen in the morning, living room and bedroom at the end of the day.</T>
      </section>
      <section className="border-t border-current px-5 py-20 sm:px-8 lg:py-28">
        <T k="built" as="h2" className="block text-4xl leading-none font-medium tracking-[-0.045em] lg:text-7xl">Built so far</T>
        <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
          {HOMES.map((home, i) => (
            <article key={home.name} className={cn(i % 2 && "md:mt-24")}>
              <img src={`${PHOTO}model-${i}.webp`} alt={`Card and wood model of ${home.name}`} width={1400} height={1050} loading="lazy" className="w-full" />
              <h3 className="mt-5 text-3xl font-medium tracking-[-0.03em]"><T k={`home${i}`}>{home.name}</T></h3>
              <T k={`home${i}text`} as="p" className="mt-2 block max-w-[44ch] text-lg leading-relaxed">{home.text}</T>
              <p className="mt-3">{home.place}, {home.year}, {home.size}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-[var(--foreground)] px-5 py-20 text-[var(--background)] sm:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <T k="time" as="h2" className="block max-w-[14ch] text-4xl leading-none font-medium tracking-[-0.045em] lg:text-7xl">A house takes about 16 months</T>
          <T k="timetext" as="p" className="max-w-[36ch] text-lg leading-relaxed">My fee is 11% of the building cost, paid in the parts shown here.</T>
        </div>
        <ol className="mt-14 space-y-2">
          {STEPS.map(([name, from, months, fee]) => (
            <li key={name} className="grid items-center gap-x-6 gap-y-1 md:grid-cols-[15rem_1fr_4rem]">
              <span className="text-lg font-medium">{name}</span>
              <span className="relative block h-12 bg-white/10"><span className="absolute inset-y-0 flex items-center bg-[var(--accent)] px-3 text-sm font-medium whitespace-nowrap text-[var(--on-accent)]" style={{ left: `${(from / 16) * 100}%`, width: `${(months / 16) * 100}%` }}>{months > 1 && `${months} months`}</span></span>
              <span className="font-medium md:text-right">{fee}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="py-20 lg:py-28">
        <T k="stuff" as="h2" className="block px-5 text-4xl leading-none font-medium tracking-[-0.045em] sm:px-8 lg:text-7xl">Six materials, and that is enough</T>
        <div className="mt-12 flex h-[34rem] max-md:h-[54rem] max-md:flex-col">
          {MATERIALS.map((name, i) => <div key={name} className="flex min-w-0 flex-1 items-end bg-cover bg-center transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:flex-[2.2]" style={{ backgroundImage: `url(${PHOTO}stuff-${i}.webp)` }}><p className="w-full bg-[var(--foreground)] px-4 py-3 font-medium text-[var(--background)] lg:min-h-18">{name}</p></div>)}
        </div>
      </section>
      <section>
        <img src={`${PHOTO}dusk.webp`} alt="The house in the evening with the lamps on" width={1600} height={1067} loading="lazy" className="max-h-[56rem] w-full object-cover" />
        <div className="px-5 pt-14 pb-32 sm:px-8 lg:pt-20">
          <T k="about" as="p" className="block max-w-[24ch] text-[clamp(2rem,5vw,4.8rem)] leading-[1.04] font-medium tracking-[-0.045em]" />
          <p className="mt-8 text-2xl lg:text-3xl"><Mail className="text-[var(--accent)] underline underline-offset-8" /></p>
        </div>
      </section>
    </div>
  );
}
