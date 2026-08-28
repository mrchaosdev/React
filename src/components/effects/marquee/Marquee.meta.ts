import type { ComponentMeta } from "@/types/component";

export const marqueeMeta: ComponentMeta = {
  id: "marquee",
  name: "Marquee",
  description:
    "Seamless infinite scroller in any of four directions, with edge fade and pause on hover.",
  category: "effects",
  tags: ["marquee", "loop", "logos", "scroll", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "Items to repeat along the track." },
    { name: "speed", type: "number", default: "28", description: "Seconds per pass." },
    { name: "direction", type: '"left" | "right" | "up" | "down"', default: '"left"' },
    { name: "pauseOnHover", type: "boolean", default: "true" },
    { name: "fade", type: "boolean", default: "true" },
    { name: "gap", type: "number", default: "24" },
  ],
  a11y: ["The duplicated track is aria-hidden so content is announced once."],
  notes: [
    "Transform-only animation — the compositor handles it without repaints.",
    "Item spacing is a trailing margin, not flex gap — that's what keeps the -50% loop exact instead of stuttering once per pass.",
    "Each item wrapper is flex, which blockifies its child — a padded inline element (a pill badge) would otherwise get clipped top and bottom, since inline padding doesn't count toward the height a block ancestor measures.",
  ],
};
