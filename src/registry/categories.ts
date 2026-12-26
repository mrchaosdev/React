import type { ComponentCategory, Engine, PerformanceLevel, Status } from "@/types/component";

export type CategoryDef = {
  id: ComponentCategory;
  label: string;
  slug: string;
  description: string;
};

export const categories: CategoryDef[] = [
  {
    id: "primitive",
    label: "Primitives",
    slug: "primitives",
    description: "Layout and surface building blocks everything else composes onto.",
  },
  {
    id: "text",
    label: "Text",
    slug: "text",
    description: "Reveals, typing, scramble, gradients — anything that animates letters.",
  },
  {
    id: "effects",
    label: "Effects",
    slug: "effects",
    description: "Wrappers that add glow, tilt, spotlight or motion to whatever they contain.",
  },
  {
    id: "background",
    label: "Backgrounds",
    slug: "backgrounds",
    description: "Full-bleed atmosphere: gradients, grids, particles, light.",
  },
  {
    id: "cursor",
    label: "Cursor",
    slug: "cursor",
    description: "Pointer-driven effects. Always off on touch.",
  },
  {
    id: "scroll",
    label: "Scroll",
    slug: "scroll",
    description: "Reveal, parallax, progress and velocity-driven motion.",
  },
  {
    id: "card",
    label: "Cards",
    slug: "cards",
    description: "Surfaces built by composing the effect primitives.",
  },
  {
    id: "button",
    label: "Buttons",
    slug: "buttons",
    description: "Actions, from plain variants to magnetic and beam-lit.",
  },
  {
    id: "form",
    label: "Forms",
    slug: "forms",
    description: "Codes, passwords, tags, files and sliders. Real inputs underneath.",
  },
  {
    id: "overlay",
    label: "Overlays",
    slug: "overlays",
    description: "Things that come up over the page: messages and sheets.",
  },
  {
    id: "navigation",
    label: "Navigation",
    slug: "navigation",
    description: "Navbars, docks, tabs and menus.",
  },
  {
    id: "media",
    label: "Media",
    slug: "media",
    description: "Image and video treatments.",
  },
  {
    id: "loader",
    label: "Loaders",
    slug: "loaders",
    description: "Spinners, skeletons and progress states.",
  },
  {
    id: "data",
    label: "Data",
    slug: "data",
    description: "Counters, meters and animated numbers.",
  },
  {
    id: "3d",
    label: "3D",
    slug: "3d",
    description: "WebGL scenes. Lazy-loaded, never in the initial bundle.",
  },
  {
    id: "experimental",
    label: "Experimental",
    slug: "experimental",
    description: "Not production ready. Lives in the lab.",
  },
];

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));

export const engines: Engine[] = ["css", "motion", "gsap", "svg", "canvas", "three", "mixed"];
export const statuses: Status[] = ["stable", "experimental", "draft", "lab", "deprecated"];
export const performanceLevels: PerformanceLevel[] = ["light", "medium", "heavy"];
