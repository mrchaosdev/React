import type { ComponentMeta } from "@/types/component";

export const borderBeamMeta: ComponentMeta = {
  id: "border-beam",
  name: "Border Beam",
  description:
    "A light travelling around the border of its parent, built from an animated conic gradient and a mask.",
  category: "effects",
  tags: ["border", "beam", "glow", "card", "css"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  props: [
    { name: "size", type: "number", default: "28", description: "Beam length, in % of the perimeter." },
    { name: "duration", type: "number", default: "6", description: "Seconds per lap." },
    { name: "delay", type: "number", default: "0" },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "borderWidth", type: "number", default: "1" },
    { name: "glow", type: "number", default: "0", description: "Softness of the light around the beam, in px." },
    { name: "reverse", type: "boolean", default: "false" },
  ],
  notes: [
    "Needs a positioned parent with a border radius; it inherits that radius.",
    "Uses @property on the gradient angle so the browser interpolates it on the compositor.",
  ],
};
