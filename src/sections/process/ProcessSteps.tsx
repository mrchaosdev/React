import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Step = { name: string; seconds: number; text: string; water: number };
export type ProcessStepsProps = { title?: string; steps?: Step[] };

const STEPS: Step[] = [
  { name: "Wet it", seconds: 45, text: "Pour 60 grams of water, enough to cover the coffee. It swells and bubbles.", water: 60 },
  { name: "Pour", seconds: 60, text: "Go round in slow circles until the scale says 300.", water: 300 },
  { name: "Top up", seconds: 30, text: "Fill to 500 in the middle. Leave the edges alone.", water: 500 },
  { name: "Wait", seconds: 60, text: "Do nothing. When it stops dripping, it is done.", water: 500 },
];
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Steps that take real time, on one long timer. Start it and follow along, or press a step to jump there. */
export function ProcessSteps({ title = "Good coffee takes three minutes and a quarter", steps = STEPS }: ProcessStepsProps) {
  const total = steps.reduce((sum, step) => sum + step.seconds, 0);
  const starts = steps.map((_, i) => steps.slice(0, i).reduce((sum, step) => sum + step.seconds, 0));
  const [time, setTime] = useState(70);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const passed = (now - last) / 1000;
      last = now;
      setTime((old) => Math.min(total, old + passed));
    }, 200);
    return () => clearInterval(timer);
  }, [running, total]);
  useEffect(() => {
    if (time >= total) setRunning(false);
  }, [time, total]);

  const at = Math.max(0, starts.filter((start) => time >= start).length - 1);
  const before = at ? steps[at - 1].water : 0;
  const poured = before + (steps[at].water - before) * Math.min(1, (time - starts[at]) / steps[at].seconds);
  const level = 396 - Math.max(0, time - 15) / (total - 15) * 150;

  return (
    <section className="flex min-h-[45rem] flex-col justify-between bg-[#5fb0a8] pt-10 font-[Zilla_Slab,serif] text-[#24120a]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@400;500;700&display=swap" precedence="default" />
      <div className="grid flex-1 items-center gap-8 px-5 sm:px-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="max-w-[16ch] text-[clamp(2.4rem,4.8vw,4.8rem)] leading-[0.98] font-bold tracking-[-0.035em] text-balance">{title}</h2>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => { if (time >= total) setTime(0); setRunning(!running); }} className="min-w-44 rounded-full bg-[#24120a] px-7 py-4 text-xl font-bold text-[#f5ead9] focus-visible:outline-3 focus-visible:outline-offset-4">{running ? "Pause" : time >= total ? "Brew again" : "Start the timer"}</button>
            <p className="text-4xl font-bold tabular-nums">{clock(time)}</p>
            <p className="text-xl tabular-nums">{Math.round(poured)} g on the scale</p>
          </div>
        </div>
        <svg viewBox="0 0 420 440" aria-hidden className="mx-auto h-80 md:h-[27rem]">
          <defs><clipPath id="pot"><path d="M120 232H300L336 372Q340 400 312 400H108Q80 400 84 372Z" /></clipPath></defs>
          {time < 135 ? <path d="M210 -10V96" stroke="#e8f7f5" strokeWidth={time < 45 ? 5 : 9} strokeLinecap="round" /> : null}
          <path d="M94 60H326L248 196H172Z" fill="#f5ead9" />
          <path d="M116 84H304L240 190H180Z" fill="#6e4023" />
          <path d="M116 84H304L297 96H123Z" fill="#a5714a" opacity={time > 0 && time < 170 ? 1 : 0} />
          <path d="M150 196H270V214H150Z" fill="#24120a" />
          {time > 15 && time < total ? <path d="M210 216V384" stroke="#4a2412" strokeWidth="5" strokeDasharray="14 12" className={running ? "animate-[ps-drip_.4s_linear_infinite] motion-reduce:animate-none" : undefined} /> : null}
          <path d="M120 232H300L336 372Q340 400 312 400H108Q80 400 84 372Z" fill="#e8f7f5" opacity=".55" />
          <rect x="60" y={level} width="300" height="200" fill="#4a2412" clipPath="url(#pot)" />
          <path d="M318 262Q388 262 380 316T334 366" fill="none" stroke="#24120a" strokeWidth="14" strokeLinecap="round" />
          <path d="M50 402H370V432H50Z" fill="#24120a" />
        </svg>
        <style>{"@keyframes ps-drip{to{stroke-dashoffset:-26}}"}</style>
      </div>
      <ol className="mt-8 flex max-md:flex-col">
        {steps.map((step, index) => {
          const done = Math.min(1, Math.max(0, (time - starts[index]) / step.seconds));
          return (
            <li key={step.name} style={{ flexGrow: step.seconds + 35, flexBasis: 0 }} aria-current={index === at ? "step" : undefined}>
              <button type="button" onClick={() => setTime(starts[index])} className="relative isolate flex size-full flex-col items-start overflow-hidden border-[#5fb0a8] bg-[#f5ead9] px-5 py-6 text-left focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#24120a] md:border-r-2 md:pb-9">
                <span aria-hidden className="absolute inset-0 -z-10 origin-left bg-[#e2b77d]" style={{ transform: `scaleX(${done})` }} />
                <span className="text-lg tabular-nums">{clock(starts[index])}</span>
                <span className={cn("text-3xl font-bold", index === at && "underline decoration-4 underline-offset-6")}>{step.name}</span>
                <span className="mt-3 max-w-[32ch] text-lg leading-snug">{step.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default ProcessSteps;
