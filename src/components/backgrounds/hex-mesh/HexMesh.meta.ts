import type { ComponentMeta } from "@/types/component";

export const hexMeshMeta: ComponentMeta = {
  id: "hex-mesh",
  name: "Hex Mesh",
  description: "A responsive honeycomb lattice with illuminated cell faces and waves that radiate from the pointer.",
  category: "background",
  tags: ["hexagon", "mesh", "shader", "ripple", "interactive"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  props: [
    { name: "color", type: "string", default: '"#5d73ff"' },
    { name: "secondaryColor", type: "string", default: '"#c65cff"' },
    { name: "accentColor", type: "string", default: '"#54f3ff"' },
    { name: "speed", type: "number", default: "1" },
    { name: "interactive", type: "boolean", default: "true" },
  ],
};
