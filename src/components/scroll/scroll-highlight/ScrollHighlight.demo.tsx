import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { ScrollHighlight } from "./ScrollHighlight";

export default function ScrollHighlightDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={scrollRef} className="relative h-[470px] w-full max-w-3xl overflow-y-auto rounded-[var(--radius-xl)] border border-white/10 bg-[#09090b]">
      <div className="sticky top-4 z-10 mx-auto flex w-fit items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase backdrop-blur-xl">
        <ArrowDown className="size-3" /> Scroll to reveal
      </div>
      <div className="h-[26vh]" />
      <div className="px-7 @sm:px-12">
        <p className="mb-7 font-mono text-[10px] tracking-[0.26em] text-violet-300/65 uppercase">Manifesto / 2026</p>
        <ScrollHighlight
          container={scrollRef}
          text="Interfaces should feel less like software and more like a place you want to stay. Every detail earns attention through rhythm, clarity and motion."
          activeColor="#f5f3ff"
          mutedColor="#312e46"
          className="text-3xl leading-[1.16] font-medium tracking-[-0.045em] @sm:text-5xl"
        />
      </div>
      <div className="h-[70vh]" />
    </div>
  );
}
