import { useRef } from "react";
import { ArrowDown, Feather, Rocket, Turtle } from "lucide-react";
import { Parallax } from "./Parallax";

const LAYERS = [
  { speed: 1.1, tone: "var(--accent)", icon: Rocket, label: "1.1 — travels furthest" },
  { speed: 0.4, tone: "var(--primary)", icon: Feather, label: "0.4 — gentle drift" },
  { speed: -0.6, tone: "var(--secondary)", icon: Turtle, label: "-0.6 — moves against scroll" },
];

export default function ParallaxDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[70vh] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)]"
    >
      <p className="sticky top-3 z-10 mx-auto flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)] shadow-[var(--shadow-sm)]">
        <ArrowDown className="size-3" />
        scroll inside this panel
      </p>

      <div className="grid grid-cols-3 gap-4 px-6 pt-[45vh] pb-[55vh]">
        {LAYERS.map((layer) => (
          <Parallax key={layer.label} speed={layer.speed} container={scrollRef}>
            <div
              className="flex h-40 flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-[var(--border)] p-4 text-center"
              style={{
                background: `color-mix(in oklab, ${layer.tone} 16%, var(--surface))`,
              }}
            >
              <layer.icon className="size-5" style={{ color: layer.tone }} />
              <p className="font-mono text-[11px] leading-relaxed text-[var(--muted)]">
                {layer.label}
              </p>
            </div>
          </Parallax>
        ))}
      </div>
    </div>
  );
}
