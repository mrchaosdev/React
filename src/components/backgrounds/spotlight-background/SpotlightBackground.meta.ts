import type { ComponentMeta } from "@/types/component";

export const spotlightBackgroundMeta: ComponentMeta = {
  id: "spotlight-background",
  name: "Spotlight Background",
  description:
    "Wide blurred beam falling from the top of a hero, with a slow sweep.",
  category: "background",
  tags: ["spotlight", "light", "hero", "beam", "css"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "x", type: "number", default: "50", description: "Origin X, in %." },
    { name: "y", type: "number", default: "-10" },
    { name: "size", type: "number", default: "90" },
    { name: "intensity", type: "number", default: "0.28" },
    { name: "animate", type: "boolean", default: "true" },
  ],
};
