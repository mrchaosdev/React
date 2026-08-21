import type { ComponentMeta } from "@/types/component";

export const badgeMeta: ComponentMeta = {
  id: "badge",
  name: "Badge",
  description: "Small status pill with an optional pulsing dot.",
  category: "primitive",
  tags: ["badge", "status", "pill"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    {
      name: "variant",
      type: '"default" | "primary" | "success" | "warning" | "outline"',
      default: '"default"',
    },
    { name: "dot", type: "boolean", default: "false" },
    { name: "pulse", type: "boolean", default: "false" },
  ],
};
