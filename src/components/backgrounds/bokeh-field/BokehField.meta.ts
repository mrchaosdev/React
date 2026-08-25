import type { ComponentMeta } from "@/types/component";

export const bokehFieldMeta: ComponentMeta = {
  id: "bokeh-field",
  name: "Bokeh Field",
  description: "A cinematic depth field of defocused optical discs, lens rings, fine grain and subtle pointer parallax.",
  category: "background",
  tags: ["bokeh", "optical", "cinematic", "shader", "depth"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  props: [
    { name: "color", type: "string", default: '"#ff8aca"' },
    { name: "secondaryColor", type: "string", default: '"#7f7bff"' },
    { name: "accentColor", type: "string", default: '"#62e8ff"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "0.85" },
  ],
};
