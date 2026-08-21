import type { ComponentMeta } from "@/types/component";

export const spinnerMeta: ComponentMeta = {
  id: "spinner",
  name: "Spinner",
  description: "Minimal loading indicator in three flavours: ring, dots, bars.",
  category: "loader",
  tags: ["spinner", "loading", "ring", "dots", "bars"],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: false,
  dependencies: [],
  featured: true,
  props: [
    { name: "variant", type: '"ring" | "dots" | "bars"', default: '"ring"' },
    { name: "size", type: "number", default: "24" },
    { name: "color", type: "string", default: "var(--primary)" },
    { name: "speed", type: "number", default: "0.8" },
  ],
  a11y: ["role=status with an aria-label so it is announced as a loading state."],
  notes: ["Not gated by reduced motion — a spinner communicates a pending operation, not decoration."],
};
