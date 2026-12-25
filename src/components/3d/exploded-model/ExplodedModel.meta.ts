import type { ComponentMeta } from "@/types/component";

export const explodedModelMeta: ComponentMeta = {
  id: "exploded-model",
  name: "Exploded Model",
  description: "A real 3D model that slides apart along its axis. Turn it, open it and point at a part to name it.",
  category: "3d",
  tags: ["blender", "3d", "glb", "webgl", "three", "product", "interactive"],
  engine: "three",
  difficulty: "hard",
  status: "stable",
  performance: "heavy",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["three", "@react-three/fiber", "@react-three/drei"],
  featured: true,
  usage: `<ExplodedModel src="/models/lens.glb" defaultAmount={0.55} roll={200} label="A camera lens in ten pieces" />`,
  props: [
    { name: "src", type: "string", description: "GLB whose parts carry a `travel` custom property." },
    { name: "label", type: "string", description: "Read out by screen readers." },
    { name: "amount", type: "number", description: "Controlled 0–1 value, for example from scroll. Hides the slider." },
    { name: "defaultAmount", type: "number", default: "0" },
    { name: "length", type: "number", default: "5", description: "Closed length along Y, in model units. Used to fit the view." },
    { name: "girth", type: "number", default: "6.7", description: "Diameter across Y." },
    { name: "roll", type: "number", default: "0", description: "Turn around its own axis, in degrees." },
    { name: "controls", type: "boolean", default: "true", description: "Slider and part list." },
  ],
  notes: [
    "In Blender, give each part an empty with a number property called travel, stack them along Z and export with custom properties on. blender/lens.py is a full example.",
    "Renders on demand: nothing is drawn while the model is still, and the canvas unmounts off screen.",
  ],
};
