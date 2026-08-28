import type { ComponentMeta } from "@/types/component";

export const scrollVelocityMeta: ComponentMeta = {
  id: "scroll-velocity",
  name: "Scroll Velocity",
  description:
    "Marquee driven by scroll velocity: it accelerates as you scroll and reverses when you scroll back.",
  category: "scroll",
  tags: ["scroll", "velocity", "marquee", "text", "motion"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "Items to repeat along the track." },
    { name: "baseSpeed", type: "number", default: "40", description: "px per second at rest." },
    { name: "boost", type: "number", default: "4", description: "Velocity multiplier ceiling." },
    { name: "direction", type: "1 | -1", default: "1" },
    { name: "gap", type: "number", default: "32", description: "Space between items, px." },
  ],
  notes: [
    "The x offset wraps at the track half-width, so the number never grows unbounded.",
    "The frame loop bails out while the tab is hidden.",
    "Item spacing is a trailing margin, not flex gap — that's what keeps the measured half-width exact instead of drifting by half a gap on every wrap.",
    "Each item wrapper is flex, which blockifies its child — a padded inline element would otherwise get clipped top and bottom, since inline padding doesn't count toward the height a block ancestor measures.",
  ],
};
