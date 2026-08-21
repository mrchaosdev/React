import type { ComponentMeta } from "@/types/component";

export const skeletonMeta: ComponentMeta = {
  id: "skeleton",
  name: "Skeleton",
  description:
    "Loading placeholder with a shimmer sweep, a soft pulse, or no motion at all.",
  category: "loader",
  tags: ["skeleton", "loading", "placeholder", "shimmer"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "variant", type: '"shimmer" | "pulse" | "static"', default: '"shimmer"' },
    { name: "rounded", type: '"sm" | "md" | "lg" | "full"', default: '"sm"' },
    { name: "speed", type: "number", default: "1.6" },
  ],
  a11y: ["aria-hidden — a placeholder should not be announced."],
};
