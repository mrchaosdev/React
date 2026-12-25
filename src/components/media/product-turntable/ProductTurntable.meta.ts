import type { ComponentMeta } from "@/types/component";

export const productTurntableMeta: ComponentMeta = {
  id: "product-turntable",
  name: "Product Turntable",
  description: "Drag to spin a product through a full turn of rendered or photographed frames.",
  category: "media",
  tags: ["blender", "product", "360", "drag", "sequence", "shop"],
  engine: "canvas",
  difficulty: "medium",
  status: "stable",
  performance: "medium",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  featured: true,
  usage: `const frames = Array.from({ length: 48 }, (_, i) => \`/images/turntable/\${String(i).padStart(2, "0")}.webp\`);

<ProductTurntable frames={frames} start={3} label="Film camera, drag to turn" />`,
  props: [
    { name: "frames", type: "string[]", description: "One full turn of image URLs, in order." },
    { name: "label", type: "string", description: "Read out by screen readers." },
    { name: "start", type: "number", default: "0", description: "Frame shown first." },
    { name: "turns", type: "number", default: "0.8", description: "Full turns for one drag across the whole width." },
    { name: "width", type: "number", default: "1200", description: "Pixel width of the frames." },
    { name: "height", type: "number", default: "900" },
  ],
  a11y: ["A slider for keyboards and screen readers: arrows step, Page Up and Page Down jump 45 degrees, Home resets."],
  notes: [
    "Frames load when the turntable comes near the screen: the first angle, then every fourth, then the rest.",
    "Vertical swipes still scroll the page. The coasting after a drag is off under reduced motion.",
  ],
};
