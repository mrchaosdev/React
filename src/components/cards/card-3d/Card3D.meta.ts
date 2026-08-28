import type { ComponentMeta } from "@/types/component";

export const card3DMeta: ComponentMeta = {
  id: "card-3d",
  name: "Card 3D",
  description:
    "A card with real depth, not just a tilt. Each layer sits on its own translateZ plane and visibly separates from the backdrop as the pointer moves.",
  category: "card",
  tags: ["card", "3d", "depth", "tilt", "layers", "hover"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "disabled",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  usage: `  return (
    <Card3D
      className="h-64 w-52"
      layers={[<Sparkles key="icon" className="mt-8 ml-8 size-6" />]}
    >
      <div className="size-full rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-400" />
    </Card3D>
  );`,
  props: [
    { name: "children", type: "ReactNode", description: "The flat backdrop plane." },
    { name: "layers", type: "ReactNode[]", description: "Content planes, nearest-to-viewer last." },
    { name: "max", type: "number", default: "14", description: "Max tilt, degrees." },
    { name: "depth", type: "number", default: "60", description: "How far the nearest layer pushes forward, px." },
    { name: "perspective", type: "number", default: "1000" },
    { name: "glare", type: "boolean", default: "true" },
  ],
  notes: [
    "perspective lives on the outer wrapper, not the tilting element — translateZ on a layer does nothing without an ancestor perspective to render it against.",
    "Falls back to a flat stack of the same layers, no transforms, on touch and under reduced motion.",
  ],
};
