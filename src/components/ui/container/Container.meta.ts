import type { ComponentMeta } from "@/types/component";

export const containerMeta: ComponentMeta = {
  id: "container",
  name: "Container",
  description:
    "Centred max-width wrapper. Owns page gutters so no section has to guess them.",
  category: "primitive",
  tags: ["layout", "container", "width"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    { name: "size", type: '"sm" | "md" | "lg" | "full"', default: '"lg"' },
    { name: "as", type: "ElementType", default: '"div"' },
    { name: "className", type: "string" },
  ],
};
