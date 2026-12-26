import type { ComponentMeta } from "@/types/component";

export const spotlightMeta: ComponentMeta = {
  id: "spotlight",
  name: "Spotlight",
  description:
    "A light that follows the pointer. It can tint a card, or be the only light on dark content.",
  category: "effects",
  tags: ["spotlight", "hover", "cursor", "card", "light"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "size", type: "number", default: "380", description: "Diameter of the light, in px." },
    { name: "intensity", type: "number", default: "0.16" },
    { name: "border", type: "boolean", default: "true" },
    { name: "reveal", type: "number", default: "0", description: "Darkens everything outside the light, 0 to 1. The light stays where the pointer left it." },
    { name: "disabled", type: "boolean", default: "false" },
  ],
  notes: [
    "Pointer position is written to CSS variables — zero React renders while moving.",
    "Touch devices never fire pointermove without a press, so the light simply stays off.",
  ],
};
