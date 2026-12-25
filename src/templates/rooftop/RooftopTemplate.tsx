import { useMemo, useRef, useState, type FormEvent } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FrameScrub } from "../shared/FrameScrub";
import { TemplatePage } from "../shared/TemplatePage";
import { DayChart } from "./DayChart";
import { clock, kwh, simulate, type Setup, type Step } from "./energy";

const image = (name: string) => `${import.meta.env.BASE_URL}images/house/${name}.webp`;
const FRAMES = Array.from({ length: 37 }, (_, i) => image(String(i).padStart(2, "0")));
const ring = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current";

/** Sky behind the house, by the hour. */
const SKY: [number, string][] = [
  [6, "#f3b68e"], [7.5, "#f3d7b4"], [9.5, "#bfdfe8"], [13, "#a9d8ea"], [16.5, "#c3dfe0"], [18.75, "#f4cf97"], [20, "#ee9d72"], [21, "#4b4470"], [22, "#141d3d"], [24, "#0c132b"],
];

const DIARY: [number, string][] = [
  [6, "The sun comes up. The kettle runs off last night’s battery."],
  [8.25, "The car leaves. The roof already makes more than the house needs."],
  [11, "Nobody is in. The spare power goes into the battery."],
  [14, "The battery is full, so the rest is sold to the grid."],
  [17.75, "Everyone is back. The oven is on and the car plugs in."],
  [20.5, "The sun goes down. The battery takes over."],
  [22.5, "Lights out. There is enough left for the morning."],
];

function stepAt(day: Step[], hour: number) {
  return day[Math.min(47, Math.floor(hour * 2))];
}

function Readout({ day, hour }: { day: Step[]; hour: number }) {
  const now = stepAt(day, hour);
  const net = now.fromGrid - now.sold;
  const rows = [
    ["Roof makes", `${now.roof.toFixed(1)} kW`],
    ["House uses", `${now.use.toFixed(1)} kW`],
    [net < -0.05 ? "To the grid" : "From the grid", `${Math.abs(net).toFixed(1)} kW`],
  ];
  return (
    <div>
      <dl className="grid grid-cols-3 gap-4 lg:block lg:max-w-xs">
        {rows.map(([name, value]) => (
          <div key={name} className="lg:flex lg:items-baseline lg:justify-between lg:border-t lg:border-current/30 lg:py-2.5">
            <dt className="text-[15px] lg:text-lg">{name}</dt>
            <dd className="text-xl font-semibold tabular-nums sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 lg:max-w-xs lg:border-t lg:border-current/30 lg:pt-3">
        <p className="flex justify-between text-[15px] lg:text-lg"><span>Battery</span><span className="font-semibold tabular-nums">{Math.round(now.level * 100)}%</span></p>
        <div className="mt-1.5 h-4 border-2 border-current p-[2px]"><div className="h-full origin-left bg-current" style={{ transform: `scaleX(${now.level})` }} /></div>
      </div>
    </div>
  );
}

/** The house stays put and the day moves: scrolling is the clock. */
function Day() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const day = useMemo(() => simulate({ panels: 12, battery: 15, car: true }), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [hour, setHour] = useState(6);
  // the last bit of scroll holds at midnight
  const through = useTransform(scrollYProgress, [0, 0.97], [0, 1]);
  useMotionValueEvent(through, "change", (p) => setHour(6 + Math.floor(Math.min(1, p) * 18 * 12) / 12));
  const sky = useTransform(through, SKY.map(([h]) => (h - 6) / 18), SKY.map(([, colour]) => colour));
  const dark = hour > 20.6;
  const started = hour > 6.6;
  const entry = DIARY.reduce((found, line) => (hour >= line[0] ? line : found));

  return (
    <motion.div ref={ref} style={{ backgroundColor: sky }} className="h-[640svh]">
      <div className={cn("sticky top-0 h-svh overflow-hidden transition-colors duration-300", dark ? "text-[#eef4f6]" : "text-[#1d2430]")}>
        <div className="absolute -inset-x-6 top-14 h-[56svh] lg:inset-y-0 lg:-right-[3%] lg:left-[28%] lg:h-auto">
          <FrameScrub frames={FRAMES} progress={through} blend={!reduced} fit="contain" label="A small house with solar panels, from sunrise to midnight" />
        </div>
        <div className="relative flex h-full flex-col justify-end px-5 pb-20 sm:px-8 lg:justify-between lg:pt-28 lg:pb-12">
          <div className="relative lg:min-h-[22rem]">
            <div className={cn("transition-opacity duration-300 lg:absolute lg:inset-x-0 lg:top-0", started && "pointer-events-none absolute opacity-0")}>
              <h1 className="max-w-[11ch] text-[clamp(2.75rem,6vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance">
                Run the house off its own roof
              </h1>
              <p className="mt-4 max-w-sm text-lg leading-snug">
                Panels, a battery and a car charger, fitted in three visits. Scroll through one June day.
              </p>
            </div>
            <div className={cn("transition-opacity duration-300", !started && "pointer-events-none absolute opacity-0 lg:static")} aria-hidden={!started}>
              <p className="text-[clamp(3.5rem,9vw,9.5rem)] leading-none font-bold tracking-[-0.045em] tabular-nums">{hour >= 24 ? "00:00" : clock(hour)}</p>
              <p className="mt-2 min-h-[3lh] max-w-xs text-lg leading-snug lg:mt-4 lg:text-xl">{entry[1]}</p>
            </div>
          </div>
          <div className={cn("mt-4 transition-opacity duration-300", !started && "max-lg:hidden")}>
            <Readout day={day} hour={Math.min(hour, 23.99)} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Estimate() {
  const [setup, setSetup] = useState<Setup>({ panels: 12, battery: 10, car: true });
  const day = useMemo(() => simulate(setup), [setup]);
  const used = kwh(day, "use");
  const own = Math.round((1 - kwh(day, "fromGrid") / used) * 100);
  const price = 2400 + setup.panels * 390 + (setup.battery ? 900 + setup.battery * 340 : 0) + (setup.car ? 850 : 0);
  return (
    <section id="estimate" className="grid gap-x-16 gap-y-12 px-5 py-16 sm:px-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:py-24">
      <div>
        <h2 className="text-4xl leading-none font-bold tracking-[-0.03em] sm:text-5xl">Try it on your roof</h2>
        <div className="mt-9 space-y-8">
          <div>
            <label htmlFor="panels" className="flex justify-between text-lg"><span>Panels</span><span className="font-semibold tabular-nums">{setup.panels}</span></label>
            <input id="panels" type="range" min={4} max={18} step={1} value={setup.panels} onChange={(event) => setSetup({ ...setup, panels: Number(event.target.value) })} className="mt-2 h-8 w-full cursor-pointer accent-[var(--primary)]" />
          </div>
          <fieldset>
            <legend className="text-lg">Battery</legend>
            <div className="mt-2 grid grid-cols-4 border-2 border-[var(--foreground)]">
              {[0, 5, 10, 15].map((size) => (
                <label key={size} className="relative cursor-pointer border-[var(--foreground)] py-2.5 text-center text-[15px] font-semibold not-last:border-r-2 has-checked:bg-[var(--foreground)] has-checked:text-[var(--background)] has-focus-visible:outline-3 has-focus-visible:outline-[var(--primary)]">
                  <input type="radio" name="battery" className="sr-only" checked={setup.battery === size} onChange={() => setSetup({ ...setup, battery: size })} />
                  {size ? `${size} kWh` : "None"}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex cursor-pointer items-center justify-between gap-4 text-lg">
            Charge a car at home
            <input type="checkbox" checked={setup.car} onChange={(event) => setSetup({ ...setup, car: event.target.checked })} className="size-6 cursor-pointer accent-[var(--primary)]" />
          </label>
        </div>
        <p className="mt-10 border-t-2 border-[var(--foreground)] pt-4 text-lg">Fitted, about</p>
        <p className="text-5xl font-bold tracking-[-0.03em] tabular-nums">£{price.toLocaleString("en-GB")}</p>
      </div>
      <div>
        <p className="mb-10 max-w-3xl text-3xl leading-[1.1] font-bold tracking-[-0.02em] text-balance sm:text-4xl" aria-live="polite">
          {own >= 99 ? "On a clear June day you would buy nothing at all." : `On a clear June day the roof covers ${own}% of what you use.`}{" "}
          {kwh(day, "sold") > 0.5 ? `You would sell ${kwh(day, "sold").toFixed(0)} kWh back.` : "Nothing is left over to sell."}
        </p>
        <DayChart steps={day} />
      </div>
    </section>
  );
}

const VISITS = [
  { image: "roof", alt: "Twelve solar panels in two rows on a tiled roof", title: "The roof, two days", note: "Scaffolding up on the first morning, panels down by the second afternoon. We replace any tile we crack." },
  { image: "battery", alt: "A white battery box and a black charger on the side wall of a house", title: "The battery, one day", note: "It hangs on an outside wall, takes up less room than a fridge and hums about as loud. Power is off for two hours." },
  { image: "car", alt: "An orange car plugged in on the drive at dusk", title: "The charger, one morning", note: "It waits for the roof first and only buys from the grid if you tell it you need the car early." },
];

function Survey() {
  const [sent, setSent] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("postcode")).toUpperCase());
  };
  return (
    <section id="survey" className="bg-[#141d3d] px-5 py-16 text-[#eef4f6] sm:px-8 lg:py-24">
      <div className="grid items-end gap-10 lg:grid-cols-2">
        <h2 className="max-w-[13ch] text-[clamp(2.75rem,6vw,6rem)] leading-[0.95] font-bold tracking-[-0.035em]">We come and look before we quote</h2>
        <div aria-live="polite">
          {sent ? (
            <p className="max-w-md text-2xl leading-snug">Thanks. We would ring you about {sent} within two days, if this were a real company.</p>
          ) : (
            <form onSubmit={submit} className="max-w-xl">
              <label htmlFor="postcode" className="text-lg">Your postcode</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input id="postcode" name="postcode" required autoComplete="postal-code" placeholder="AB1 2CD" className="h-14 w-full min-w-0 border-2 border-current bg-transparent px-4 text-xl uppercase placeholder:text-[#eef4f6]/60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#f4cf97]" />
                <button type="submit" className={cn("h-14 shrink-0 cursor-pointer bg-[#f4cf97] px-7 text-lg font-semibold text-[#141d3d] hover:bg-white", ring)}>Book a survey</button>
              </div>
              <p className="mt-3 text-[15px]">Free, takes an hour, and we leave you the drawings either way.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/** A solar installer whose page is one day at one house, with a working estimate. */
export function RooftopTemplate() {
  return (
    <TemplatePage
      name="Rooftop"
      fonts={["Familjen+Grotesk:wght@400..700"]}
      className="font-[Familjen_Grotesk,sans-serif] text-[17px] leading-relaxed"
      theme={{
        "--background": "#eef4f6",
        "--surface": "#dfe9ec",
        "--foreground": "#1d2430",
        "--muted": "#565c66",
        "--border": "rgba(29,36,48,.16)",
        "--border-strong": "rgba(29,36,48,.5)",
        "--primary": "#b0481c",
      }}
    >
      <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-7 px-5 py-4 text-[#1d2430] sm:px-8 sm:py-6">
        <a href="#estimate" className={cn("mr-auto text-xl font-bold tracking-tight", ring)}>Larkfield Solar</a>
        <a href="#estimate" className={cn("hidden hover:underline sm:block", ring)}>Estimate</a>
        <a href="#visits" className={cn("hidden hover:underline sm:block", ring)}>How it is fitted</a>
        <a href="#survey" className={cn("bg-[#1d2430] px-4 py-2 font-semibold text-white hover:bg-black", ring)}>Book a survey</a>
      </header>
      <main>
        <Day />
        <Estimate />
        <section id="visits" className="grid md:grid-cols-3">
          {VISITS.map((visit) => (
            <article key={visit.title} className="flex flex-col">
              <img src={image(visit.image)} alt={visit.alt} width={1200} height={900} loading="lazy" className="aspect-[4/3] w-full object-cover md:aspect-[4/5]" />
              <div className="px-5 pt-5 pb-12 sm:px-8">
                <h3 className="text-2xl font-bold tracking-[-0.02em]">{visit.title}</h3>
                <p className="mt-2 max-w-sm">{visit.note}</p>
              </div>
            </article>
          ))}
        </section>
        <Survey />
      </main>
      <footer className="bg-[#141d3d] px-5 pb-24 text-sm text-[#eef4f6] sm:px-8">
        <p className="border-t border-current/40 pt-5">
          Larkfield Solar is made up and so are its prices. The energy figures come from a simple model of one clear day, not from a survey.
        </p>
      </footer>
    </TemplatePage>
  );
}

export default RooftopTemplate;
