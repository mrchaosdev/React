import { ArrowUpRight, Sparkles } from "lucide-react";
import { GlassNavbar } from "./GlassNavbar";

const ITEMS = [
  { id: "work", label: "Work" },
  { id: "studio", label: "Studio" },
  { id: "notes", label: "Notes" },
  { id: "about", label: "About" },
];

export default function GlassNavbarDemo() {
  return (
    <div className="relative min-h-[350px] w-full max-w-4xl overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[#050507] p-4 @sm:p-7">
      <div className="absolute -top-32 left-1/4 h-72 w-72 rounded-full bg-violet-600/25 blur-[90px]" />
      <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-cyan-500/15 blur-[100px]" />
      <GlassNavbar
        items={ITEMS}
        defaultValue="studio"
        brand={<div className="flex items-center gap-2.5 text-white"><span className="grid size-9 place-items-center rounded-xl bg-white text-black"><Sparkles className="size-4" /></span><span className="text-sm font-semibold tracking-tight">Form / 24</span></div>}
        action={<button className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black transition-transform hover:scale-[1.02]">Start a project <ArrowUpRight className="size-3.5" /></button>}
      />
      <div className="relative flex min-h-[250px] items-end px-3 pb-4 @sm:px-6">
        <p className="max-w-md text-3xl font-light tracking-[-0.055em] text-white/90 @sm:text-5xl">Ideas become<br /><span className="text-white/35">digital matter.</span></p>
      </div>
    </div>
  );
}
