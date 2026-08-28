import type { ComponentMeta } from "@/types/component";

export const tiltMeta: ComponentMeta = {
  id: "tilt",
  name: "Tilt",
  description:
    "3D perspective tilt driven by pointer position, with an optional specular glare.",
  category: "effects",
  tags: ["tilt", "3d", "hover", "card", "perspective"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "max", type: "number", default: "12", description: "Max rotation in degrees." },
    { name: "scale", type: "number", default: "1.02" },
    { name: "perspective", type: "number", default: "900" },
    { name: "glare", type: "boolean", default: "true" },
    { name: "reverse", type: "boolean", default: "false" },
  ],
  notes: [
    "Falls back to a static wrapper on touch and reduced motion.",
    "Compose inside GlowBorder or Spotlight for a full card treatment.",
  ],
};
