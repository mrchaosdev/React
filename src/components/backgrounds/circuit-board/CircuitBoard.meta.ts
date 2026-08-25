import type { ComponentMeta } from "@/types/component";

export const circuitBoardMeta: ComponentMeta = {
  id: "circuit-board",
  name: "Circuit Board",
  description: "A living PCB field with routed traces, traveling packets, scan light and pointer-local activation.",
  category: "background",
  tags: ["circuit", "technology", "shader", "network", "interactive"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: '"#26f7a4"' },
    { name: "secondaryColor", type: "string", default: '"#31a7ff"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "0.9" },
    { name: "interactive", type: "boolean", default: "true" },
  ],
};
