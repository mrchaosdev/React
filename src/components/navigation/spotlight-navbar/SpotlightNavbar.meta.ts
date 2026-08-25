import type { ComponentMeta } from "@/types/component";

export const spotlightNavbarMeta: ComponentMeta = {
  id: "spotlight-navbar",
  name: "Spotlight Navbar",
  description: "A compact dark navigation pill with pointer-local illumination and a spring-mounted active capsule.",
  category: "navigation",
  tags: ["navbar", "spotlight", "pill", "icons", "interactive"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  props: [
    { name: "items", type: "SpotlightNavItem[]" },
    { name: "leading", type: "ReactNode" },
    { name: "trailing", type: "ReactNode" },
    { name: "spotlightColor", type: "string", default: '"#8b5cf6"' },
    { name: "compact", type: "boolean", default: "false" },
    { name: "onChange", type: "(id: string) => void" },
  ],
};
