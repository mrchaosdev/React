import type { ComponentMeta } from "@/types/component";

export const starfieldMeta: ComponentMeta = {
  id: "starfield",
  name: "Starfield",
  description:
    "Perspective starfield flying toward the camera, with an optional hyperspace streak mode.",
  category: "background",
  tags: ["stars", "space", "canvas", "warp", "hero"],
  engine: "canvas",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "count", type: "number", default: "320", description: "Scaled down automatically on small screens." },
    { name: "speed", type: "number", default: "1" },
    { name: "warp", type: "boolean", default: "true", description: "Stretch stars into streaks." },
    { name: "depth", type: "number", default: "900" },
    { name: "color", type: "string", default: "--foreground token" },
  ],
  notes: [
    "Stars are recycled rather than reallocated when they cross the near plane.",
    "Loop pauses off-screen and while the tab is hidden; frozen under reduced motion.",
  ],
};
