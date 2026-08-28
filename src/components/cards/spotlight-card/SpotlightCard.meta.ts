import type { ComponentMeta } from "@/types/component";

export const spotlightCardMeta: ComponentMeta = {
  id: "spotlight-card",
  name: "Spotlight Card",
  description:
    "Tilt over glow border over spotlight — the composition example, shipped as one component with every layer toggleable.",
  category: "card",
  tags: ["card", "spotlight", "tilt", "glow", "composition"],
  engine: "mixed",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "Card content." },
    { name: "tilt", type: "boolean", default: "true" },
    { name: "glow", type: "boolean", default: "true" },
    { name: "beam", type: "boolean", default: "false" },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "padding", type: "string", default: '"p-6"' },
  ],
  notes: [
    "Adds no new effect code — it is four primitives in a fixed order.",
    "Tilt and Spotlight both stand down on touch, so the card degrades to a plain surface.",
  ],
};
