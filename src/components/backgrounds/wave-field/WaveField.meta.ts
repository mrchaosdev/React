import type { ComponentMeta } from "@/types/component";

export const waveFieldMeta: ComponentMeta = {
  id: "wave-field",
  name: "Wave Field",
  description: "Eleven luminous filaments flow through a warped spectral field and bend softly toward the pointer.",
  category: "background",
  tags: ["waves", "filaments", "silk", "shader", "interactive"],
  engine: "mixed",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: '"#ff4f9a"' },
    { name: "secondaryColor", type: "string", default: '"#9c65ff"' },
    { name: "accentColor", type: "string", default: '"#4ce7ff"' },
    { name: "speed", type: "number", default: "1" },
    { name: "intensity", type: "number", default: "0.95" },
  ],
};
