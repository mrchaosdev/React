import type { ComponentMeta } from "@/types/component";

export const scrollProgressMeta: ComponentMeta = {
  id: "scroll-progress",
  name: "Scroll Progress",
  description:
    "Spring-smoothed reading progress as a top bar or an SVG ring. Page or any scroll container.",
  category: "scroll",
  tags: ["scroll", "progress", "bar", "indicator", "svg"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "variant", type: '"bar" | "ring"', default: '"bar"' },
    { name: "height", type: "number", default: "3" },
    { name: "color", type: "string", description: "Any CSS background value." },
    { name: "target", type: "RefObject<HTMLElement>", description: "Omit to track the document." },
    { name: "position", type: '"top" | "bottom"', default: '"top"' },
  ],
  notes: ["scaleX on a fixed bar — no width animation, no layout work."],
};
