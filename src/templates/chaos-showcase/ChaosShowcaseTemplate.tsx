import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { ALL, INKS, print, type Poster, type Rule } from "./press";
import { Sheet } from "./Sheet";

const RULES: { id: Rule; name: string; text: string }[] = [
  { id: "turn", name: "Turn", text: "Every shape may spin, but only on its own middle." },
  { id: "drift", name: "Drift", text: "Shapes leave their square. The further you push, the further they go." },
  { id: "grow", name: "Grow", text: "One in six gets greedy and takes the room of its neighbours." },
  { id: "vanish", name: "Vanish", text: "Some do not turn up. The gaps are what stop it being noise." },
];
/** Real sheet sizes in centimetres. */
const SIZES = [
  { name: "A3", w: 29.7, h: 42, price: 18 },
  { name: "A2", w: 42, h: 59.4, price: 32 },
  { name: "A1", w: 59.4, h: 84.1, price: 55 },
  { name: "B0", w: 100, h: 141.4, price: 120 },
];
const LAST = 99999;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#15120f]";
const display = "font-[Climate_Crisis,sans-serif] uppercase";

function save(poster: Poster) {
  const canvas = document.createElement("canvas");
  canvas.width = 2480;
  canvas.height = 3508;
  print(canvas, poster);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `chaos-press-${poster.number}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

/** A print shop with one machine. A number picks the poster and one slider decides how badly it goes. */
export function ChaosShowcaseTemplate() {
  const [number, setNumber] = useState(4817);
  const [chaos, setChaos] = useState(34);
  const [rules, setRules] = useState(ALL);
  const [inks, setInks] = useState(INKS[0]);
  const [size, setSize] = useState(SIZES[2]);
  const poster = useMemo<Poster>(() => ({ number, chaos: chaos / 100, rules, inks }), [number, chaos, rules, inks]);
  const wall = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ ...poster, number: ((number + (i + 1) * 137) % LAST) + 1 })), [poster, number]);
  // the letters rot along with the picture, but stop while you can still read them
  const year = 1979 + Math.round(chaos * 0.52);

  return (
    <TemplatePage
      name="Chaos Showcase"
      fonts={["Climate+Crisis:YEAR@1979..2050", "Rethink+Sans:wght@400..700"]}
      className="font-[Rethink_Sans,sans-serif] text-lg leading-snug"
      theme={{ "--background": inks.paper, "--foreground": "#15120f", "--border": "#15120f", "--primary": inks.ink[0] }}
    >
      <main>
        <section id="press" className="flex min-h-svh flex-col">
          <h1 className={cn(display, "px-[2vw] pt-5 text-center text-[9vw] leading-[0.9] whitespace-nowrap max-md:text-[17.4vw] max-md:whitespace-normal")} style={{ fontVariationSettings: `"YEAR" ${year}` }}>
            Chaos Press
          </h1>
          <div className="px-5 pt-5 pb-4 sm:px-8">
            <label className="flex items-center gap-5 text-2xl font-semibold">
              Tidy
              <input type="range" min={0} max={100} value={chaos} onChange={(event) => setChaos(Number(event.target.value))} aria-label="Amount of chaos" className={cn("h-12 min-w-0 flex-1 cursor-ew-resize accent-[#15120f]", focus)} />
              Chaos
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4 bg-[#15120f] px-5 py-5 text-white sm:px-8">
            <p className="mr-auto max-w-sm">We print one poster for every number up to {LAST.toLocaleString("en-GB")}. Try your birthday.</p>
            <div role="group" aria-label="Inks" className="flex gap-3">
              {INKS.map((set) => (
                <button key={set.name} type="button" aria-label={set.name} title={set.name} aria-pressed={set === inks} onClick={() => setInks(set)} className="flex h-12 w-16 overflow-hidden outline-offset-3 focus-visible:outline-3 focus-visible:outline-white aria-pressed:outline-3 aria-pressed:outline-white">
                  {set.ink.map((ink) => <span key={ink} className="flex-1" style={{ background: ink }} />)}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-3">
              Number
              <input
                type="text"
                inputMode="numeric"
                value={number}
                onChange={(event) => setNumber(Math.min(LAST, Number(event.target.value.replace(/\D/g, "").slice(0, 5))))}
                className="h-12 w-28 bg-white px-3 text-2xl font-semibold text-[#15120f] tabular-nums focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
              />
            </label>
            <button type="button" onClick={() => setNumber(1 + Math.floor(Math.random() * LAST))} className="h-12 bg-white px-6 font-semibold text-[#15120f] active:scale-[.97] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white">Any other</button>
          </div>
          <div className="relative min-h-[24rem] flex-1">
            <Sheet poster={poster} label={`Poster number ${number} in the ${inks.name} inks, ${chaos} percent chaos`} className="absolute inset-0" />
          </div>
        </section>

        <section id="rules" className="grid gap-x-4 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:py-24" aria-label="The four rules">
          {RULES.map((rule) => (
            <button
              key={rule.id}
              type="button"
              aria-pressed={rules[rule.id]}
              onClick={() => setRules((all) => ({ ...all, [rule.id]: !all[rule.id] }))}
              className="group flex flex-col text-left focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#15120f]"
            >
              <Alone rule={rule.id} poster={poster} />
              <span className="flex flex-1 flex-col gap-2 pt-5 pb-10">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-4xl font-bold tracking-tight group-aria-[pressed=false]:line-through">{rule.name}</span>
                  <span className="underline decoration-2 underline-offset-4">{rules[rule.id] ? "Leave it out" : "Put it back"}</span>
                </span>
                <span>{rule.text}</span>
              </span>
            </button>
          ))}
        </section>

        <section className="bg-[#15120f] pt-16 text-white lg:pt-24">
          <h2 className="px-5 text-[clamp(2.4rem,6vw,6rem)] leading-[0.95] font-bold tracking-[-0.04em] text-balance sm:px-8">Same rules, other numbers</h2>
          <ul className="mt-10 grid grid-cols-3 gap-1 sm:grid-cols-6 lg:grid-cols-8">
            {wall.map((other) => (
              <li key={other.number}>
                <button
                  type="button"
                  aria-label={`Put number ${other.number} on the press`}
                  onClick={() => {
                    setNumber(other.number);
                    document.getElementById("press")?.scrollIntoView();
                  }}
                  className="group relative block aspect-[210/297] w-full focus-visible:z-10 focus-visible:outline-4 focus-visible:outline-white"
                >
                  <Sheet poster={other} />
                  <span className="absolute bottom-0 left-0 bg-[#15120f] px-2.5 py-1 text-base tabular-nums opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">{other.number}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="order" aria-labelledby="size">
          <div className="relative h-[34rem] overflow-hidden lg:h-[46rem]" style={{ background: inks.ink[2] }}>
            <div className="absolute inset-x-0 bottom-0 h-[11%] bg-[#15120f]" />
            <div className="absolute bottom-[11%] left-1/2 flex h-[89%] -translate-x-1/2 items-end [--cm:calc(34rem*.89/240)] lg:[--cm:calc(46rem*.89/240)]">
              <div className="relative mr-[calc(var(--cm)*70)] bg-[#15120f]/15 max-sm:hidden" style={{ width: "calc(var(--cm) * 82)", height: "calc(var(--cm) * 203)" }} aria-hidden>
                <span className="absolute top-1/2 right-[8%] size-[calc(var(--cm)*6)] rounded-full bg-[#15120f]" />
              </div>
              <div className="flex h-full items-center" style={{ width: "calc(var(--cm) * 100)" }}>
                <div className="mx-auto shadow-[0_2px_4px_rgb(0_0_0/.3),0_16px_30px_-12px_rgb(0_0_0/.45)] transition-[width,height] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none" style={{ width: `calc(var(--cm) * ${size.w})`, height: `calc(var(--cm) * ${size.h})` }}>
                  <Sheet poster={poster} label={`Your poster on a wall at ${size.name}, next to a door`} />
                </div>
              </div>
            </div>
          </div>
          <div className="grid gap-x-16 gap-y-10 px-5 pt-12 pb-28 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h2 id="size" className="text-3xl font-bold tracking-tight">How big, next to a door?</h2>
              <div role="group" aria-labelledby="size" className="mt-3 flex flex-wrap items-baseline gap-x-8">
                {SIZES.map((item) => (
                  <button key={item.name} type="button" aria-pressed={item === size} onClick={() => setSize(item)} className={cn("text-[clamp(3.2rem,8vw,8rem)] leading-none font-bold tracking-[-0.05em] opacity-45 transition-opacity hover:opacity-75 aria-pressed:opacity-100", focus)}>{item.name}</button>
                ))}
              </div>
              <p className="mt-4">{size.w} by {size.h} cm, three inks on 170 gram paper. Ready in a week.</p>
            </div>
            <div className="flex flex-col gap-3 text-xl font-semibold sm:flex-row lg:flex-col">
              <a href={`mailto:press@example.com?subject=${encodeURIComponent(`Number ${number}, ${size.name}, ${inks.name}, chaos ${chaos}`)}`} className={cn("bg-[#15120f] px-8 py-5 text-center text-white hover:bg-black", focus)}>Print number {number}, £{size.price}</a>
              <button type="button" onClick={() => save(poster)} className={cn("border-3 border-[#15120f] px-8 py-4 hover:bg-[#15120f] hover:text-white", focus)}>Download it for nothing</button>
            </div>
            <p className="text-base lg:col-span-2">Chaos Press is made up, and so are its prices. The posters are real: your browser draws them from the number.</p>
          </div>
        </section>
      </main>
    </TemplatePage>
  );
}

/** The current poster with a single rule at full strength, so you can see what that rule does. */
function Alone({ rule, poster }: { rule: Rule; poster: Poster }) {
  const alone = useMemo<Poster>(() => ({ ...poster, chaos: 0.8, rules: { turn: false, drift: false, grow: false, vanish: false, [rule]: true } }), [poster, rule]);
  return <span className="block aspect-[4/3] w-full overflow-hidden transition-opacity group-aria-[pressed=false]:opacity-25"><Sheet poster={alone} /></span>;
}

export default ChaosShowcaseTemplate;
