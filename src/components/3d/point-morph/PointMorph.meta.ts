import type { ComponentMeta } from "@/types/component";

export const pointMorphMeta: ComponentMeta = {
  id: "point-morph",
  name: "Point Morph",
  description: "A cloud of 36,000 dots that comes apart and settles into the next 3D object. Drive it by click or by scroll.",
  category: "3d",
  tags: ["blender", "particles", "3d", "morph", "webgl", "scroll", "interactive"],
  engine: "canvas",
  difficulty: "hard",
  status: "stable",
  performance: "heavy",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["ogl"],
  featured: true,
  inspiredBy: ["https://noa-ferreira-template.modulify.website/"],
  usage: `const stages = useMemo(() => [
  { shape: "/points/umbrella.bin" },
  { shape: "/points/camera.bin", x: 0.4, turn: -20 },
], []);

const [index, setIndex] = useState(0);

<div className="h-[34rem]">
  <PointMorph stages={stages} progress={index} label="Objects drawn in dots" />
</div>`,
  props: [
    { name: "stages", type: "PointStage[]", description: "shape (a .bin URL or makeShape result), x and y from -1 to 1, scale, turn in degrees. Keep it referentially stable." },
    { name: "progress", type: "number | MotionValue<number>", description: "Stage to show. Fractions sit between two objects." },
    { name: "label", type: "string", description: "Read out by screen readers." },
    { name: "color", type: "string", default: "--foreground token" },
    { name: "accentColor", type: "string", default: "--primary token" },
    { name: "size", type: "number", default: "1.9", description: "Dot size in CSS pixels." },
    { name: "scatter", type: "number", default: "0.5", description: "How far dots stray while changing shape." },
    { name: "interactive", type: "boolean", default: "true", description: "Dots step aside for a mouse." },
  ],
  notes: [
    "blender/points.py samples any mesh into a .bin file, about 420 KB for 36,000 points with shading and normals.",
    "The dots are real 3D points: they turn, and the ones facing away fade out.",
    "Half the dots on narrow screens. Stops drawing off screen. Under reduced motion it cuts straight to the nearest object and holds still.",
  ],
};
