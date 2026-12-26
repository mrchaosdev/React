import type { ComponentMeta } from "@/types/component";

export const magneticMeta: ComponentMeta = {
  id: "magnetic",
  name: "Magnetic",
  description:
    "Pulls its child toward the pointer on a spring, from a padded edge or from a set distance away.",
  category: "effects",
  tags: ["magnetic", "hover", "cursor", "button", "spring"],
  engine: "motion",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "children", type: "ReactNode", description: "The element to wrap." },
    { name: "strength", type: "number", default: "0.35" },
    { name: "padding", type: "number", default: "24", description: "Extra hit area in px." },
    { name: "reach", type: "number", default: "0", description: "Feel the pointer from this many px away. Replaces padding, and lets neighbours react together." },
    { name: "stiffness", type: "number", default: "220" },
    { name: "damping", type: "number", default: "18" },
  ],
  notes: [
    "Renders a plain wrapper on touch devices and under reduced motion.",
    "Transform only — no layout is ever touched.",
  ],
};
