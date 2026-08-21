import type { ComponentMeta } from "@/types/component";

export const buttonMeta: ComponentMeta = {
  id: "button",
  name: "Button",
  description:
    "Six-variant button built on class-variance-authority. The base every fancier button composes onto.",
  category: "button",
  tags: ["button", "cta", "variants"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  featured: true,
  props: [
    {
      name: "variant",
      type: '"primary" | "secondary" | "outline" | "ghost" | "gradient" | "glow"',
      default: '"primary"',
    },
    { name: "size", type: '"sm" | "md" | "lg" | "icon"', default: '"md"' },
  ],
  a11y: [
    "Renders a real button element",
    "Focus ring inherited from the global :focus-visible rule",
    "Disabled state removes pointer events",
  ],
};
