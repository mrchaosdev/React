import { ArrowUpRight, AudioWaveform, Boxes, Orbit, Sparkles } from "lucide-react";
import { HorizontalScroll } from "./HorizontalScroll";

const PROJECTS = [
  { number: "01", title: "Chromatic sound", icon: AudioWaveform, colors: ["#ff4fa8", "#684cff"] },
  { number: "02", title: "Spatial systems", icon: Boxes, colors: ["#40d9ff", "#3569ff"] },
  { number: "03", title: "Living orbit", icon: Orbit, colors: ["#ffc85a", "#ff5b6e"] },
  { number: "04", title: "Synthetic light", icon: Sparkles, colors: ["#75ffcb", "#367bff"] },
];

export default function HorizontalScrollDemo() {
  return (
    <HorizontalScroll height={470} cardWidth={310} gap={16} className="max-w-4xl rounded-[var(--radius-xl)] border border-white/10 bg-[#07070a]">
      {PROJECTS.map((project) => (
        <article key={project.number} className="group relative h-[350px] overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 text-white shadow-2xl">
          <div className="absolute inset-0 opacity-70" style={{ background: `radial-gradient(circle at 75% 20%, ${project.colors[0]}66, transparent 38%), radial-gradient(circle at 10% 90%, ${project.colors[1]}55, transparent 44%)` }} />
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.14)_1px,transparent_1px)] [background-size:32px_32px]" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-white/55"><span>PROJECT {project.number}</span><ArrowUpRight className="size-4" /></div>
            <project.icon className="size-20 self-center text-white/80 drop-shadow-[0_0_30px_rgba(255,255,255,.25)]" strokeWidth={0.9} />
            <div><h3 className="text-2xl font-medium tracking-[-0.04em]">{project.title}</h3><p className="mt-2 text-xs text-white/45">Direction · Motion · Interface</p></div>
          </div>
        </article>
      ))}
    </HorizontalScroll>
  );
}
