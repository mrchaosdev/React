import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { photo } from "../shared/photo";
import { Mail, T, useKit } from "./kit";
import { OnTheWall, Shown, Story } from "./more/PhotographerMore";

type Shot = { file: string; title: string; by: string };
const SERIES: { name: string; shots: Shot[] }[] = [
  {
    name: "Coast",
    shots: [
      { file: "red-boat", title: "Red boat, no owner", by: "Anton Sulsky" },
      { file: "lighthouse", title: "Lighthouse before rain", by: "Tony Naccarato" },
      { file: "surf-rocks", title: "Tide coming in", by: "Angelina Odemchuk" },
      { file: "long-pier", title: "The long pier", by: "Christopher Sardegna" },
      { file: "dawn-sea", title: "Six in the morning", by: "Kelly Sikkema" },
      { file: "harbour-steps", title: "Two people, one stair", by: "Elisabetta Foco" },
      { file: "pier-rails", title: "End of the line", by: "Cristian Moscoso" },
      { file: "sea-marker", title: "Marker in still water", by: "Billy Lam" },
      { file: "cliff-village", title: "Houses under the cliff", by: "Chris Adams" },
      { file: "flat-sea", title: "Low cloud", by: "Ireneuilia" },
    ],
  },
  {
    name: "Street",
    shots: [
      { file: "two-cars", title: "Neighbours", by: "Dietmar Becker" },
      { file: "tuk-tuk", title: "Waiting for a fare", by: "Alan Haverty" },
      { file: "coloured-street", title: "Washing day", by: "Charles L." },
      { file: "times-square", title: "Eleven at night", by: "Wojtek Witkowski" },
      { file: "tricycle", title: "Number 45", by: "Florian Klauer" },
      { file: "green-bicycle", title: "The blue door", by: "Alexander Shustov" },
      { file: "camper-van", title: "Sunday parking", by: "müllermarc" },
      { file: "hot-rod", title: "Farmer Boy", by: "Gabe Rodriguez" },
    ],
  },
];

export function Photographer() {
  const { text, editing } = useKit();
  const [series, setSeries] = useState(0);
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const wall = useRef<HTMLDivElement>(null);
  const { shots } = SERIES[series];
  const shot = shots[at];

  useEffect(() => {
    for (const item of shots) new Image().src = photo(item.file);
  }, [shots]);

  const wanted = SERIES.flatMap((item) => item.shots).filter((item) => picks.includes(item.file));

  return (
    <div className="font-[Schibsted_Grotesk,sans-serif]">
      {/* the picture follows the pointer: left edge is the first frame, right edge the last */}
      <div
        ref={wall}
        className="relative h-[calc(100dvh-3.5rem)] min-h-[34rem] touch-pan-y overflow-hidden outline-offset-[-4px] focus-visible:outline-4"
        tabIndex={0}
        role="group"
        aria-label={`${SERIES[series].name} photographs. Move the pointer across, swipe, or use the arrow keys.`}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setAt(Math.min(shots.length - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * shots.length))));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") setAt((at + 1) % shots.length);
          else if (event.key === "ArrowLeft") setAt((at + shots.length - 1) % shots.length);
        }}
      >
        {shots.map((item, i) => <img key={item.file} src={photo(item.file)} alt={i === at ? item.title : ""} aria-hidden={i !== at} draggable={false} className={cn("absolute inset-0 size-full object-cover select-none", i === at ? "visible" : "invisible")} />)}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(0_0_0/.45),transparent_32%,transparent_55%,rgb(0_0_0/.7))]" />
        <div className="absolute inset-x-5 top-7 flex flex-wrap items-start justify-between gap-6 text-white sm:inset-x-8">
          <div>
            <T k="name" as="h1" className="block text-4xl font-bold tracking-[-0.03em] lg:text-5xl" />
            <T k="intro" as="p" className="mt-2 max-w-[34ch] text-lg leading-snug" />
          </div>
          <div role="group" aria-label="Series" className="flex text-lg font-semibold">
            {SERIES.map((item, i) => <button key={item.name} type="button" aria-pressed={i === series} onClick={() => { setSeries(i); setAt(0); }} className="h-11 px-4 aria-pressed:bg-white aria-pressed:text-black">{item.name}</button>)}
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-20 text-white sm:inset-x-8">
          <p className="text-[clamp(1.8rem,4.6vw,4.5rem)] leading-none font-bold tracking-[-0.035em]" aria-live="polite">{shot.title}</p>
          <p className="mt-2 text-sm">Sample photo by {shot.by}, Unsplash</p>
          <div aria-hidden="true" className="mt-6 flex gap-1">
            {shots.map((item, i) => <span key={item.file} className={cn("h-1 flex-1", i === at ? "bg-[var(--accent)]" : "bg-white/40")} />)}
          </div>
        </div>
      </div>

      <Story />
      <OnTheWall />
      <Shown />
      <section className="px-5 py-16 sm:px-8 lg:py-24" id="sheet">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="text-4xl font-bold tracking-[-0.03em] lg:text-6xl">Contact sheet</h2>
          <T k="prints" as="p" className="max-w-[44ch] text-lg leading-snug" />
        </div>
        {SERIES.map((item) => (
          <div key={item.name} className="mt-10 grid grid-cols-2 gap-x-2 gap-y-5 md:grid-cols-4 xl:grid-cols-5">
            {item.shots.map((frame, i) => {
              const on = picks.includes(frame.file);
              return (
                <button key={frame.file} type="button" aria-pressed={on} aria-label={`Circle ${frame.title}`} onClick={() => setPicks((all) => (on ? all.filter((file) => file !== frame.file) : [...all, frame.file]))} className="group relative text-left outline-offset-4 focus-visible:outline-2">
                  <img src={photo(frame.file)} alt="" loading="lazy" className={cn("aspect-[3/2] w-full object-cover transition-opacity", picks.length > 0 && !on && "opacity-55 group-hover:opacity-100")} />
                  <span className="mt-1.5 flex justify-between text-sm"><span>{frame.title}</span><span className="tabular-nums">{item.name[0]}{i + 1}</span></span>
                  {/* a grease pencil ring, drawn on when you pick a frame */}
                  <svg aria-hidden="true" viewBox="0 0 300 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-[-3%] top-[-4%] aspect-[3/2] w-[106%] overflow-visible">
                    <path d="M206 18C120-6 22 22 14 92c-8 66 74 98 150 94 78-4 128-44 122-100C281 34 196 10 108 26" pathLength={1} fill="none" stroke="var(--accent)" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="transition-[stroke-dashoffset] duration-500 ease-out [stroke-dasharray:1] motion-reduce:transition-none" style={{ strokeDashoffset: on ? 0 : 1, opacity: on ? 1 : 0 }} />
                  </svg>
                </button>
              );
            })}
          </div>
        ))}
      </section>

      <section className="border-t border-[var(--border)] px-5 pt-16 pb-32 sm:px-8 lg:pt-24">
        <p aria-live="polite" className="max-w-[26ch] text-[clamp(1.8rem,4vw,3.8rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance">{wanted.length ? `You circled ${wanted.map((item) => item.title).join(", ")}.` : "Circle a frame above, or just write to me."}</p>
        <p className="mt-7 text-2xl lg:text-3xl">
          {editing || !wanted.length ? <Mail className="underline underline-offset-8" /> : (
            <a href={`mailto:${text.email}?subject=Prints&body=${encodeURIComponent(`Please send me a price for:\n${wanted.map((item) => item.title).join("\n")}`)}`} className="inline-flex min-h-14 items-center bg-[var(--accent)] px-7 text-xl font-bold text-[var(--on-accent)]">Ask for a price on {wanted.length}</a>
          )}
        </p>
      </section>
    </div>
  );
}
