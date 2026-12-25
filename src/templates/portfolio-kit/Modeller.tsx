import { lazy, Suspense, useCallback, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { Mail, T } from "./kit";
import { Files, Hours, Stills } from "./more/ModellerMore";
import type { Look } from "./Studio";

const Studio = lazy(() => import("./Studio").then((module) => ({ default: module.Studio })));
const NAMES = ["Table radio", "Camera lens", "GPU server"];
const NOTES = [
  "Orange shell, steel aerial and a dial that turns on the Wren Radio page.",
  "Every ring is a separate part, so the lens can come apart on screen.",
  "The one that comes apart on the Texas Inference page, fan blades included.",
];
const LOOKS: Look[] = ["Finished", "Clay", "Wireframe"];

export function Modeller({ accent }: { accent: string }) {
  const calm = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [look, setLook] = useState<Look>("Finished");
  const [angle, setAngle] = useState(-35);
  const [triangles, setTriangles] = useState(0);
  const count = useCallback((next: number) => setTriangles(next), []);

  return (
    <div className="font-[Sora,sans-serif]">
      <div className="relative h-[calc(100dvh-3.5rem)] min-h-[40rem] overflow-hidden">
        <div className="absolute inset-0 bottom-24 cursor-grab active:cursor-grabbing max-lg:top-40 max-lg:bottom-52">
          <Suspense fallback={null}><Studio index={index} look={look} angle={angle} accent={accent} calm={calm} onCount={count} /></Suspense>
        </div>
        <div className="pointer-events-none absolute inset-x-5 top-6 flex flex-wrap items-start justify-between gap-5 sm:inset-x-8 *:pointer-events-auto">
          <div>
            <T k="name" as="h1" className="block text-3xl font-semibold tracking-[-0.03em] lg:text-4xl" />
            <T k="intro" as="p" className="mt-2 max-w-[36ch] leading-relaxed" />
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <div role="group" aria-label="Surface" className="flex bg-[var(--foreground)] p-1 text-sm font-medium text-[var(--background)]">
              {LOOKS.map((item) => <button key={item} type="button" aria-pressed={item === look} onClick={() => setLook(item)} className="h-10 px-4 aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)]">{item}</button>)}
            </div>
            <label className="flex items-center gap-3 text-sm font-medium max-lg:hidden">Light<input type="range" min={-180} max={180} value={angle} onChange={(event) => setAngle(Number(event.target.value))} className="h-9 w-48 accent-[var(--foreground)]" /></label>
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-20 sm:inset-x-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4" aria-live="polite">
            <p className="max-w-[32ch] leading-relaxed">{NOTES[index]}</p>
            <p className="font-medium tabular-nums">{triangles.toLocaleString("en-US")} triangles</p>
          </div>
          <div role="tablist" aria-label="Models" className="grid grid-cols-3 border-t-2 border-current">
            {NAMES.map((name, i) => <button key={name} type="button" role="tab" aria-selected={i === index} onClick={() => setIndex(i)} className={cn("-mt-0.5 border-t-[6px] pt-2 pb-1 text-left text-base font-semibold sm:text-lg tracking-[-0.02em] transition-opacity lg:pt-3 lg:text-2xl", i === index ? "border-current" : "border-transparent opacity-75 hover:opacity-100")}>{name}</button>)}
          </div>
        </div>
      </div>
      <Stills />
      <Hours />
      <Files />
      <section className="grid gap-10 bg-[var(--foreground)] px-5 pt-16 pb-32 text-[var(--background)] sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:pt-24">
        <T k="about" as="p" className="max-w-[28ch] text-[clamp(1.6rem,3.2vw,3rem)] leading-[1.15] font-medium tracking-[-0.03em]" />
        <p className="self-end text-xl lg:text-right lg:text-2xl"><Mail className="underline underline-offset-8" /></p>
      </section>
    </div>
  );
}
