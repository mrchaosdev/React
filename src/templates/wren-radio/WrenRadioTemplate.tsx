import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { TemplatePage } from "../shared/TemplatePage";
import { createReceiver, STATIONS, tunedTo } from "./sound";

const RadioStage = lazy(() => import("./RadioStage").then((module) => ({ default: module.RadioStage })));
const ring = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current";
const shout = "font-[family-name:Shrikhand] font-normal leading-[0.95]";
const PRICE = 189;
/** On a phone the words slide over the radio, so they bring their own background. */
const panel =
  "max-lg:-mx-5 max-lg:w-[calc(100%+2.5rem)] max-lg:max-w-none max-lg:bg-[var(--background)] max-lg:px-5 max-lg:pt-5 max-lg:transition-colors max-lg:duration-500 sm:max-lg:-mx-8 sm:max-lg:w-[calc(100%+4rem)] sm:max-lg:px-8";

/** Each finish repaints the page behind it. */
const FINISHES = [
  { name: "Tangerine", shell: "#c8330d", page: "#f5c95d", ink: "#331407" },
  { name: "Bottle", shell: "#0d4a35", page: "#f0a58f", ink: "#2b0f0c" },
  { name: "Custard", shell: "#efb01f", page: "#17463d", ink: "#fbeecb" },
  { name: "Ink", shell: "#1c3278", page: "#a9cfc4", ink: "#0f1a3c" },
];

const PARTS = [
  ["Runs for", "30 hours on a charge"],
  ["Weighs", "1.4 kg with the strap"],
  ["Picks up", "FM, 88 to 108"],
  ["Plugs into", "USB-C, headphones"],
  ["Opens with", "four ordinary screws"],
];

/** A radio you can play before you buy it: one live model carried down the whole page. */
export function WrenRadioTemplate() {
  const page = useRef<HTMLElement>(null);
  const receiver = useRef<ReturnType<typeof createReceiver> | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: page, offset: ["start start", "end end"] });
  const [finish, setFinish] = useState(0);
  const [at, setAt] = useState(98);
  const [volume, setVolume] = useState(0.5);
  const [on, setOn] = useState(false);
  const [count, setCount] = useState(1);
  const [ordered, setOrdered] = useState(false);
  const look = FINISHES[finish];
  const station = tunedTo(at);

  // sound only ever starts from a press on the switch
  const power = () => {
    receiver.current ??= createReceiver();
    setOn((was) => !was);
  };
  useEffect(() => receiver.current?.set(on, at, volume), [on, at, volume]);
  useEffect(() => {
    const hush = () => document.hidden && setOn(false);
    document.addEventListener("visibilitychange", hush);
    return () => {
      document.removeEventListener("visibilitychange", hush);
      receiver.current?.close();
      receiver.current = null;
    };
  }, []);

  const button = cn("cursor-pointer rounded-full bg-[var(--foreground)] px-7 py-3.5 text-lg font-bold text-[var(--background)] transition-transform active:scale-[0.97]", ring);

  return (
    <TemplatePage
      name="Wren Radio"
      fonts={["Shrikhand", "Karla:wght@400..800"]}
      className="font-[Karla,sans-serif] text-[17px] leading-relaxed transition-colors duration-500"
      scheme={finish === 2 ? "dark" : "light"}
      theme={{
        "--background": look.page,
        "--surface": look.page,
        "--foreground": look.ink,
        "--muted": look.ink,
        "--border": `color-mix(in srgb, ${look.ink} 25%, transparent)`,
        "--border-strong": look.ink,
        "--primary": look.ink,
      }}
    >
      <main ref={page} className="relative">
        {/* the stage stays; the words scroll over it */}
        <div className="sticky top-0 z-10 h-svh overflow-hidden">
          <Suspense fallback={null}>
            <div className="absolute inset-0">
              <RadioStage progress={scrollYProgress} colour={look.shell} station={at} volume={volume} on={on} reduced={reduced} onStation={setAt} onPower={power} />
            </div>
          </Suspense>
        </div>

        <div className="relative -mt-[100svh]">
          <section className="relative h-svh overflow-x-clip">
            <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center gap-7 px-5 py-5 sm:px-8 *:pointer-events-auto">
              <a href="#tune" className={cn("mr-auto text-lg font-bold", ring)}>Wren</a>
              <a href="#tune" className={cn("hidden hover:underline sm:block", ring)}>Listen</a>
              <a href="#inside" className={cn("hidden hover:underline sm:block", ring)}>Round the back</a>
              <a href="#buy" className={cn("rounded-full bg-[var(--foreground)] px-5 py-2 font-bold text-[var(--background)]", ring)}>Buy, £{PRICE}</a>
            </header>
            <h1 className={cn("absolute inset-x-0 top-[9svh] text-center text-[min(31vw,60svh)] select-none max-sm:top-[13svh]", shout)}>Wren</h1>
            <div className="pointer-events-none absolute inset-x-5 bottom-20 z-20 flex flex-wrap items-end justify-between gap-5 sm:inset-x-8 sm:bottom-10">
              <p className="max-w-xs text-xl leading-snug font-bold">A portable FM radio you tune by hand, in four colours.</p>
              <p className="text-[15px] max-sm:hidden">Drag it to turn it round</p>
            </div>
          </section>

          <section id="tune" className="pointer-events-none relative z-20 flex min-h-[130svh] items-end px-5 pb-24 sm:px-8 lg:items-center lg:pb-0">
            <div className={cn("pointer-events-auto w-full max-w-sm", panel)}>
              <h2 className={cn("text-[clamp(2.75rem,5vw,5rem)]", shout)}>Turn the dial</h2>
              <p className="mt-3 text-lg leading-snug">Four stations are out there. Grab the dial on the radio, or use the slider.</p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <p aria-live="polite" className="leading-tight">
                  <span className="block text-4xl font-extrabold tabular-nums">{at.toFixed(1)}</span>
                  <span>{!on ? "Switched off" : station ? `${station.name}. ${station.note}` : "Just hiss here"}</span>
                </p>
                <button type="button" onClick={power} aria-pressed={on} className={cn(button, "shrink-0")}>{on ? "Switch off" : "Switch on"}</button>
              </div>
              <label className="mt-5 block">
                <span className="sr-only">Station</span>
                <input type="range" min={88} max={108} step={0.1} value={at} onChange={(event) => setAt(Number(event.target.value))} className="h-8 w-full cursor-pointer accent-[var(--foreground)]" />
              </label>
              <div className="flex flex-wrap gap-2">
                {STATIONS.map((s) => (
                  <button key={s.name} type="button" aria-pressed={station === s} onClick={() => setAt(s.at)} className={cn("cursor-pointer rounded-full border-2 border-[var(--foreground)] px-3.5 py-1 font-bold aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)]", ring)}>
                    {s.name}
                  </button>
                ))}
              </div>
              <label className="mt-4 flex items-center gap-4">
                Volume
                <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="h-8 flex-1 cursor-pointer accent-[var(--foreground)]" />
              </label>
            </div>
          </section>

          <section id="inside" className="pointer-events-none relative z-20 flex min-h-[130svh] items-end justify-end px-5 pb-24 sm:px-8 lg:items-center lg:pb-0">
            <div className={cn("pointer-events-auto w-full max-w-md", panel)}>
              <h2 className={cn("text-[clamp(2.75rem,5vw,5rem)]", shout)}>Made to be mended</h2>
              <p className="mt-3 text-lg leading-snug">The back comes off with a kitchen screwdriver. Every part inside has a number, and we sell all of them.</p>
              <dl className="mt-6">
                {PARTS.map(([name, value]) => (
                  <div key={name} className="flex justify-between gap-6 border-t-2 border-[var(--foreground)] py-2.5 text-lg">
                    <dt>{name}</dt>
                    <dd className="text-right font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section id="buy" className="pointer-events-none relative z-20 flex min-h-[120svh] items-end px-5 pb-20 sm:px-8 lg:items-center lg:pb-0">
            <div className={cn("pointer-events-auto w-full max-w-md", panel)}>
              <h2 className={cn("text-[clamp(2.75rem,5vw,5rem)]", shout)}>Pick a colour</h2>
              <fieldset className="mt-5">
                <legend className="sr-only">Finish</legend>
                <div className="flex gap-3">
                  {FINISHES.map((option, i) => (
                    <label key={option.name} className="relative size-14 cursor-pointer rounded-full border-3 border-transparent p-1 has-checked:border-[var(--foreground)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-current">
                      <input type="radio" name="finish" className="sr-only" checked={i === finish} onChange={() => { setFinish(i); setOrdered(false); }} />
                      <span className="block size-full rounded-full border-2 border-[#fff6e3]" style={{ background: option.shell }} />
                      <span className="sr-only">{option.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="mt-3 text-lg font-bold">{look.name}</p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t-2 border-[var(--foreground)] pt-5">
                <div className="flex items-center gap-1 text-lg font-bold">
                  <button type="button" aria-label="One fewer" disabled={count === 1} onClick={() => { setCount(count - 1); setOrdered(false); }} className={cn("size-11 cursor-pointer rounded-full border-2 border-current disabled:cursor-not-allowed disabled:opacity-40", ring)}>−</button>
                  <span className="w-10 text-center tabular-nums" aria-live="polite">{count}</span>
                  <button type="button" aria-label="One more" disabled={count === 9} onClick={() => { setCount(count + 1); setOrdered(false); }} className={cn("size-11 cursor-pointer rounded-full border-2 border-current disabled:cursor-not-allowed disabled:opacity-40", ring)}>+</button>
                </div>
                <p className="text-5xl font-extrabold tracking-tight tabular-nums">£{(count * PRICE).toLocaleString("en-GB")}</p>
              </div>
              <button type="button" onClick={() => setOrdered(true)} className={cn(button, "mt-5 w-full")}>{ordered ? "In your basket" : "Add to basket"}</button>
              <p className="mt-3" aria-live="polite">{ordered ? "This is a sample shop, so nothing was ordered." : "Posted within two days. Send it back within sixty."}</p>
              <p className="mt-5 text-sm">Wren is a made-up radio, modelled in Blender. The stations are played by your browser.</p>
            </div>
          </section>
        </div>
      </main>
    </TemplatePage>
  );
}

export default WrenRadioTemplate;
