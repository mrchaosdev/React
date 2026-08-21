import type { ComponentMeta } from "@/types/component";

export const sectionMeta: ComponentMeta = {
  id: "section",
  name: "Section",
  description:
    "Page section with vertical rhythm and an optional eyebrow / title / description header.",
  category: "primitive",
  tags: ["layout", "section", "spacing"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "eyebrow", type: "ReactNode" },
    { name: "title", type: "ReactNode" },
    { name: "description", type: "ReactNode" },
    { name: "align", type: '"left" | "center"', default: '"left"' },
    { name: "bleed", type: "boolean", default: "false", description: "Skip the container — for full-width backgrounds." },
  ],
};
