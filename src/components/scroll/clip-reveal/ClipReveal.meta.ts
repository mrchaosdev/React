import type { ComponentMeta } from "@/types/component";

export const clipRevealMeta: ComponentMeta = {
  id: "clip-reveal",
  name: "Clip Reveal",
  description: "A pinned stage where a second layer is uncovered by a wipe, circle or blinds as you scroll.",
  category: "scroll",
  tags: ["scroll", "clip-path", "reveal", "pin", "transition"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  usage: `<ClipReveal shape="circle" before={<Day />} after={<Night />} />`,
  props: [
    { name: "before", type: "ReactNode", description: "Layer shown first." },
    { name: "after", type: "ReactNode", description: "Layer uncovered by scroll." },
    { name: "shape", type: '"wipe" | "circle" | "blinds"', default: '"wipe"' },
    { name: "distance", type: "number", default: "1.4", description: "Extra scroll length, in stage heights." },
    { name: "height", type: "number", description: "Stage height in px; defaults to 100svh." },
    { name: "container", type: "RefObject<HTMLElement>", description: "Omit to track the page." },
    { name: "progress", type: "number", description: "Controlled 0–1 value, ignores scroll." },
  ],
  notes: ["Reduced motion shows both layers stacked, with no pinning."],
};
