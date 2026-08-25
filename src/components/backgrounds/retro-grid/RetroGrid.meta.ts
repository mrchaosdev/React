import type { ComponentMeta } from "@/types/component";

export const retroGridMeta: ComponentMeta = {
  id: "retro-grid",
  name: "Retro Grid",
  description: "An endless perspective grid with a striped synthwave sun, horizon bloom and a sparse star field.",
  category: "background",
  tags: ["retro", "perspective", "synthwave", "shader", "grid"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  props: [
    { name: "color", type: "string", default: '"#ff3ca6"' },
    { name: "secondaryColor", type: "string", default: '"#6d4dff"' },
    { name: "accentColor", type: "string", default: '"#ffd36a"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "1" },
  ],
};
