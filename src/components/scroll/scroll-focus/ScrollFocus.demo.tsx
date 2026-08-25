import { useRef } from "react";
import { Aperture, Layers3, ScanLine } from "lucide-react";
import { ScrollFocus } from "./ScrollFocus";

const ITEMS = [
  { icon: Aperture, index: "01", title: "Find the signal", body: "Each scene resolves as it reaches the centre line.", tone: "#63e6ff" },
  { icon: Layers3, index: "02", title: "Hold attention", body: "Blur and scale create depth without hijacking native scroll.", tone: "#a478ff" },
  { icon: ScanLine, index: "03", title: "Leave softly", body: "The scene returns to atmosphere as the next one arrives.", tone: "#ff75b7" },
];

export default function ScrollFocusDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={scrollRef} className="relative h-[470px] w-full max-w-3xl overflow-y-auto rounded-[var(--radius-xl)] border border-white/10 bg-[#06070b]">
      <div className="pointer-events-none sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/8 bg-[#06070b]/75 px-5 backdrop-blur-xl">
        <span className="font-mono text-[10px] tracking-[0.22em] text-white/45 uppercase">Scroll focus · scroll ↓</span>
        <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
      </div>
      <div className="pointer-events-none sticky top-1/2 z-10 h-px bg-gradient-to-r from-transparent via-white/12 to-transparent" />
      <div className="py-[18vh]">
        <ScrollFocus container={scrollRef} itemClassName="mx-auto mb-16 w-[86%]">
          {ITEMS.map((item) => (
            <article key={item.index} className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-7 shadow-2xl backdrop-blur-xl @sm:p-9">
              <div className="absolute -top-16 -right-16 size-40 rounded-full opacity-20 blur-3xl" style={{ background: item.tone }} />
              <div className="relative flex items-start gap-5">
                <div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.06]" style={{ color: item.tone }}><item.icon className="size-5" /></div>
                <div><p className="font-mono text-[10px] tracking-[0.2em] text-white/35">SCENE {item.index}</p><h3 className="mt-2 text-2xl font-medium tracking-[-0.04em] text-white">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-white/45">{item.body}</p></div>
              </div>
            </article>
          ))}
        </ScrollFocus>
      </div>
    </div>
  );
}
