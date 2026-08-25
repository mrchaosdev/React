import type { ComponentMeta } from "@/types/component";

export const glassNavbarMeta: ComponentMeta = {
  id: "glass-navbar",
  name: "Glass Navbar",
  description: "A responsive floating glass navbar with a spring-driven active pill and animated mobile navigation sheet.",
  category: "navigation",
  tags: ["navbar", "glass", "responsive", "mobile", "navigation"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: ["motion", "lucide-react"],
  featured: true,
  props: [
    { name: "items", type: "GlassNavItem[]" },
    { name: "brand", type: "ReactNode" },
    { name: "action", type: "ReactNode" },
    { name: "value", type: "string" },
    { name: "defaultValue", type: "string" },
    { name: "onChange", type: "(id: string) => void" },
  ],
};
