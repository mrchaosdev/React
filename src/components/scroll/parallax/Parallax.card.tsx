import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { Parallax } from "./Parallax";

const LAYERS = [
  { speed: 1.1, tone: "var(--accent)" },
  { speed: 0.4, tone: "var(--primary)" },
  { speed: -0.6, tone: "var(--secondary)" },
];

export default function ParallaxCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AutoScroll>
      <div ref={ref} className="relative h-full overflow-y-auto">
        <div className="grid grid-cols-3 gap-4 px-6 py-[190px]">
          {LAYERS.map((layer) => (
            <Parallax key={layer.speed} speed={layer.speed} container={ref}>
              <div
                className="grid h-44 place-items-center rounded-[var(--radius-md)] font-mono text-lg"
                style={{ background: `color-mix(in oklab, ${layer.tone} 32%, var(--surface))` }}
              >
                {layer.speed}
              </div>
            </Parallax>
          ))}
        </div>
      </div>
    </AutoScroll>
  );
}
