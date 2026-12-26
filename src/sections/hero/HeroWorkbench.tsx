import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export type HeroWorkbenchProps = { title?: string; description?: string; price?: number };

const SHADES = [
  { id: "Dome", path: "M-150 120C-150 -10 -80 -60 0 -60S150 -10 150 120Z", foot: 150 },
  { id: "Cone", path: "M-46 -60H46L172 120H-172Z", foot: 172 },
  { id: "Drum", path: "M-118 -40H118L128 120H-128Z", foot: 128 },
];
const PAINTS = [
  { id: "Moss", color: "#6b7f3a" },
  { id: "Brick", color: "#c4512d" },
  { id: "Fog", color: "#c9ced0" },
  { id: "Ink", color: "#26364f" },
];

/** The product is the hero: choose the parts of a lamp and pull the cord. The room follows the light. */
export function HeroWorkbench({ title = "Build your lamp, then switch it on", description = "Every part unscrews, so you can change your mind in ten years.", price = 94 }: HeroWorkbenchProps) {
  const id = useId();
  const [shade, setShade] = useState(SHADES[0]);
  const [paint, setPaint] = useState(PAINTS[1]);
  const [height, setHeight] = useState(46);
  const [on, setOn] = useState(true);
  const top = 560 - height * 6;

  const option = "cursor-pointer rounded-lg border-2 border-current/30 px-4 py-2.5 has-checked:border-current has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-3";
  return (
    <section className={cn("relative isolate grid min-h-[45rem] overflow-hidden font-[Lexend,sans-serif] transition-colors duration-500 lg:min-h-svh lg:grid-cols-[1fr_1.1fr_1fr]", on ? "bg-[#eec06a] text-[#2b2109]" : "bg-[#1d2417] text-[#dfe3cf]")}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@300..700&display=swap" precedence="default" />
      <div className="px-5 pt-10 sm:px-10 lg:self-end lg:pb-14">
        <h1 className="text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[1.03] font-semibold tracking-[-0.05em] text-balance">{title}</h1>
        <p className="mt-5 max-w-sm text-lg leading-relaxed font-light">{description}</p>
      </div>

      <svg viewBox="0 0 600 800" className="mx-auto h-[34rem] w-full lg:h-full lg:overflow-visible" role="img" aria-label={`A ${paint.id.toLowerCase()} lamp with a ${shade.id.toLowerCase()} shade, ${on ? "switched on" : "switched off"}`}>
        <defs>
          <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6cf" stopOpacity=".95" /><stop offset="1" stopColor="#fff6cf" stopOpacity="0" /></linearGradient>
        </defs>
        <g className="transition-opacity duration-300" opacity={on ? 1 : 0}>
          <path d={`M${300 - shade.foot + 8} ${top + 118}H${300 + shade.foot - 8}L${470 + height} 740H${130 - height}Z`} fill={`url(#${id}-beam)`} />
        </g>
        {/* a side table whose legs run off the bottom of the screen on wide layouts */}
        <path d="M130 738H470Q482 738 482 750T470 762H440L462 1500H438L412 762H188L162 1500H138L160 762H130Q118 762 118 750T130 738Z" fill={on ? "#9c6a26" : "#0c110a"} className="transition-[fill] duration-500" />
        <path d={`M294 ${top + 60}H306V716H294Z`} fill="#3a3226" />
        <path d="M206 738C206 716 250 706 300 706S394 716 394 738Z" fill={paint.color} />
        <circle cx="300" cy={top + 122} r="34" fill={on ? "#fffbe6" : "#7c8268"} />
        <g transform={`translate(300 ${top})`}><path d={shade.path} fill={paint.color} /><path d={shade.path} fill="#000" opacity={on ? 0.06 : 0.38} /></g>
        <g onClick={() => setOn(!on)} className="cursor-pointer" aria-hidden>
          <path d={`M${300 + shade.foot * 0.55} ${top + 118}V${top + (on ? 226 : 210)}`} stroke="#3a3226" strokeWidth="3" />
          <circle cx={300 + shade.foot * 0.55} cy={top + (on ? 236 : 220)} r="12" fill="#fffbe6" stroke="#3a3226" strokeWidth="3" />
          <rect x={300 + shade.foot * 0.55 - 30} y={top + 120} width="60" height="150" fill="transparent" />
        </g>
      </svg>

      <form className="space-y-7 px-5 pb-12 sm:px-10 lg:self-end lg:pb-14" onSubmit={(event) => event.preventDefault()}>
        <fieldset>
          <legend className="mb-3">Shade</legend>
          <div className="flex flex-wrap gap-2">{SHADES.map((item) => <label key={item.id} className={option}><input type="radio" name={`${id}-shade`} className="sr-only" checked={item === shade} onChange={() => setShade(item)} />{item.id}</label>)}</div>
        </fieldset>
        <fieldset>
          <legend className="mb-3">Paint, {paint.id.toLowerCase()}</legend>
          <div className="flex gap-3">{PAINTS.map((item) => <label key={item.id} className="size-12 cursor-pointer rounded-full border-2 border-transparent bg-clip-padding ring-current ring-offset-0 has-checked:ring-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-5" style={{ backgroundColor: item.color }}><input type="radio" name={`${id}-paint`} aria-label={item.id} className="sr-only" checked={item === paint} onChange={() => setPaint(item)} /></label>)}</div>
        </fieldset>
        <label className="block">Height, {height} cm<input type="range" min={30} max={72} value={height} onChange={(event) => setHeight(Number(event.target.value))} className="mt-2 block h-8 w-full max-w-sm accent-current" /></label>
        <div className="flex flex-wrap gap-3 text-lg font-medium">
          <button type="submit" className={cn("rounded-lg px-6 py-4 focus-visible:outline-3 focus-visible:outline-offset-3", on ? "bg-[#2b2109] text-[#ffe9b8]" : "bg-[#dfe3cf] text-[#1d2417]")}>Order for £{price + Math.round((height - 30) / 2)}</button>
          <button type="button" aria-pressed={on} onClick={() => setOn(!on)} className="rounded-lg px-4 py-4 underline decoration-2 underline-offset-6 focus-visible:outline-3">{on ? "Switch it off" : "Switch it on"}</button>
        </div>
      </form>
    </section>
  );
}

export default HeroWorkbench;
