import type { ComponentMeta } from "@/types/component";

export const orbitalBlueprintMeta: ComponentMeta = {
  id: "orbital-blueprint",
  name: "Orbital Blueprint",
  description: "A shaded procedural planet with atmospheric rim light, animated orbit tracks, telemetry grid and stars.",
  category: "background",
  tags: ["orbit", "planet", "space", "shader", "technical"],
  engine: "mixed",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  props: [
    { name: "color", type: "string", default: '"#3ccfff"' },
    { name: "secondaryColor", type: "string", default: '"#5670ff"' },
    { name: "accentColor", type: "string", default: '"#ffd98a"' },
    { name: "speed", type: "number", default: "1" },
    { name: "interactive", type: "boolean", default: "true" },
  ],
};
