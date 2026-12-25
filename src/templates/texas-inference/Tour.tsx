import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { GPU_GB, SERVER_GB, STEPS } from "./facts";

const Rig = lazy(() => import("./Rig").then((module) => ({ default: module.Rig })));
const STOPS = STEPS.length + 1;
const TAGS = STEPS.flatMap((step) => step.tags);
const BITS = [16, 8, 4] as const;
const SIZES = [8, 70, 405, 1000];

/** Slider steps run evenly from 1 billion to 5 trillion parameters. */
const billions = (step: number) => {
  const raw = 5000 ** (step / 200);
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
  return Math.round(raw / unit) * unit;
};
const stepFor = (size: number) => Math.round((Math.log(size) / Math.log(5000)) * 200);
const words = (size: number) => (size >= 1000 ? `${size / 1000} trillion` : `${size} billion`);

export function Tour() {
  const calm = useReducedMotion() ?? false;
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const stop = useRef(0);
  const wake = useRef<() => void>(() => {});
  const tags = useRef<(HTMLElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState(70);
  const [bits, setBits] = useState<(typeof BITS)[number]>(16);

  const need = Math.round(((size * bits) / 8) * 1.2);
  const gpus = Math.ceil(need / GPU_GB);
  const fits = need <= SERVER_GB;

  useEffect(() => {
    const read = () => {
      const box = track.current!.getBoundingClientRect();
      const at = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight))) * (STOPS + 0.35);
      stop.current = Math.min(STOPS, at);
      // the grey floor slides up over the orange as the lid comes off
      const wipe = Math.min(1, Math.max(0, (at - 0.12) / 0.62));
      floor.current!.style.clipPath = `inset(${(1 - wipe) * 100}% 0 0 0)`;
      for (const [i, panel] of panels.current.entries()) {
        if (!panel) continue;
        const off = i === STOPS && at > STOPS ? 0 : at - i;
        const seen = Math.min(1, Math.max(0, 1.75 - Math.abs(off) * 4));
        panel.style.opacity = String(seen);
        panel.style.translate = `0 ${calm ? 0 : off * -70}px`;
        panel.inert = seen < 0.5;
        panel.style.visibility = seen === 0 ? "hidden" : "visible";
      }
      wake.current();
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    const watch = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    watch.observe(track.current!);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      watch.disconnect();
    };
  }, [calm]);
  const loaded = useCallback(() => setReady(true), []);

  const panel = "absolute inset-x-5 bottom-20 lg:inset-x-auto lg:bottom-auto lg:left-[max(2.5rem,4vw)] lg:top-1/2 lg:w-[min(30rem,34vw)]";
  const title = "text-[clamp(1.9rem,3.5vw,3.6rem)] leading-[0.98] font-extrabold tracking-[-0.02em] text-balance [font-stretch:112%]";

  return (
    <section ref={track} id="inside" aria-label="The server" className="relative h-[760vh]">
      <div ref={stage} className="sticky top-0 h-dvh overflow-hidden bg-[#ff5b22] text-[#160a05]">
        <p aria-hidden="true" className="absolute inset-x-0 top-[12%] text-center text-[23.4vw] leading-[0.74] font-black tracking-[-0.045em] text-white select-none [font-stretch:125%] max-lg:top-24">TEXAS</p>
        <div ref={floor} className="absolute inset-0 bg-[#d5d8da]" style={{ clipPath: "inset(100% 0 0 0)" }} />

        <div className={cn("absolute inset-x-0 top-0 h-[52%] transition-opacity duration-700 max-lg:[mask-image:linear-gradient(#000_88%,transparent)] lg:h-full", ready ? "opacity-100" : "opacity-0")}>
          <Suspense fallback={null}>
            <Rig active={active} stop={stop} load={need} tags={tags} wake={wake} onReady={loaded} calm={calm} />
          </Suspense>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[52%] lg:h-full">
          {TAGS.map((tag, i) => (
            <span key={`${tag.node}-${i}`} ref={(node) => { tags.current[i] = node; }} className="absolute top-0 left-0 opacity-0">
              <i className="absolute bottom-0 left-0 h-9 w-0.5 -translate-x-1/2 bg-[#160a05]" />
              <b className="absolute bottom-9 left-0 -translate-x-1/2 bg-[#160a05] px-2 py-1 text-xs leading-none font-semibold whitespace-nowrap text-white lg:text-sm">{tag.text}</b>
            </span>
          ))}
        </div>

        <div ref={(node) => { panels.current[0] = node; }} className="absolute inset-x-5 bottom-20 flex flex-col gap-5 lg:inset-x-[max(2.5rem,4vw)] lg:bottom-12 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <h1 className="max-w-[15ch] text-[clamp(2.1rem,4.4vw,4.6rem)] leading-[0.95] font-extrabold tracking-[-0.025em] text-balance [font-stretch:112%]">Private AI servers you can rent</h1>
          <div className="max-w-sm">
            <p className="text-lg leading-snug font-medium">Take one NVIDIA B300 GPU or all eight. Memory is designed to stay encrypted while your work runs, and your data is stored in Texas.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href="#quote" className="flex h-12 items-center bg-[#160a05] px-6 font-semibold text-white transition-colors hover:bg-black">Ask for a quote</a>
              <a href="#fit" className="flex h-12 items-center gap-2 px-4 font-semibold ring-2 ring-[#160a05] ring-inset">Check your model fits <ArrowDown className="size-4" /></a>
            </div>
          </div>
        </div>

        {STEPS.map((item, i) => (
          <div key={item.title} className={panel} style={{ visibility: "hidden" }} ref={(node) => { panels.current[i + 1] = node; }}>
            <div className="lg:-translate-y-1/2">
              <h2 className={title}>{item.title}</h2>
              <p className="mt-4 max-w-[36ch] text-base leading-relaxed font-medium lg:mt-6 lg:text-lg">{item.body}</p>
            </div>
          </div>
        ))}

        <div className={panel} style={{ visibility: "hidden" }} ref={(node) => { panels.current[STOPS] = node; }}>
          <div className="lg:-translate-y-1/2">
            <h2 className={title}>Will your model fit?</h2>
            <label className="mt-4 block font-semibold lg:mt-7" htmlFor="size">Model size: {words(size)} parameters</label>
            <input id="size" type="range" min={0} max={200} value={stepFor(size)} aria-valuetext={`${words(size)} parameters`} onChange={(event) => setSize(billions(Number(event.target.value)))} className="mt-1 h-10 w-full cursor-pointer accent-[#c93800]" />
            <div className="flex gap-1.5">
              {SIZES.map((preset) => <button key={preset} type="button" onClick={() => setSize(preset)} className="h-9 px-3 text-sm font-semibold ring-1 ring-[#160a05]/35 ring-inset hover:ring-[#160a05]">{preset >= 1000 ? `${preset / 1000}T` : `${preset}B`}</button>)}
            </div>
            <fieldset className="mt-4">
              <legend className="mb-1.5 text-sm font-semibold">Weights stored at</legend>
              <div className="grid grid-cols-3">
                {BITS.map((item) => (
                  <label key={item} className="grid h-11 cursor-pointer place-items-center text-sm font-semibold ring-1 ring-[#160a05]/35 ring-inset has-checked:bg-[#160a05] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                    <input type="radio" name="bits" className="sr-only" checked={bits === item} onChange={() => setBits(item)} />{item}-bit
                  </label>
                ))}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-5 text-xl leading-snug font-bold lg:text-2xl">
              {fits ? `It needs about ${need.toLocaleString("en-US")} GB, so ${gpus === 1 ? "one GPU is" : gpus === 8 ? "all eight GPUs are" : `${gpus} GPUs are`} enough.` : `It needs about ${need.toLocaleString("en-US")} GB. One server has ${SERVER_GB.toLocaleString("en-US")} GB, so it does not fit.`}
            </p>
            <p className="mt-2 text-sm leading-relaxed max-lg:hidden">Parameters times bytes for each one, plus 20% for the working memory. Long prompts and many users need more.</p>
          </div>
        </div>
      </div>
      <span id="fit" className="absolute bottom-0 h-dvh" />
    </section>
  );
}
