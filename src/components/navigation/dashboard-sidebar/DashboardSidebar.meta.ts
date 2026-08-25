import type { ComponentMeta } from "@/types/component";

export const dashboardSidebarMeta: ComponentMeta = {
  id: "dashboard-sidebar",
  name: "Dashboard Sidebar",
  description: "A collapsible product sidebar with grouped navigation, badges, active state and a composable account footer.",
  category: "navigation",
  tags: ["sidebar", "dashboard", "collapse", "navigation", "saas"],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion", "lucide-react"],
  featured: true,
  props: [
    { name: "sections", type: "DashboardSidebarSection[]" },
    { name: "brand", type: "ReactNode" },
    { name: "footer", type: "ReactNode" },
    { name: "collapsed", type: "boolean" },
    { name: "defaultCollapsed", type: "boolean", default: "false" },
    { name: "accentColor", type: "string", default: '"#8b5cf6"' },
    { name: "onChange", type: "(id: string) => void" },
  ],
};
