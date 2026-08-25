import type { ComponentMeta } from "@/types/component";

export const lightRaysMeta: ComponentMeta = {
  id: "light-rays",
  name: "Light Rays",
  description: "Volumetric light shafts with layered atmospheric noise, floating dust and a pointer-steered source.",
  category: "background",
  tags: ["light", "rays", "volumetric", "shader", "cinematic"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: '"#64d8ff"' },
    { name: "secondaryColor", type: "string", default: '"#9d72ff"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "0.9" },
    { name: "interactive", type: "boolean", default: "true" },
  ],
};
