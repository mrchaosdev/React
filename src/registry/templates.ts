import type { TemplateEntry } from "@/types/registry";

/**
 * Templates are the only place a full page composition lives.
 * They are lazy by construction — a template is never in the shell bundle.
 *
 * `stack` holds component names exactly as their meta spells them, so the
 * templates page can link each one to its component page.
 */
export const templates: TemplateEntry[] = [
  {
    id: "lost-property",
    name: "Lost Property",
    description:
      "A night train's lost and found. One cloud of dots turns into each thing left behind, then you claim yours.",
    stack: ["Point Morph"],
    sections: ["Station clock", "Five finds", "Shelf search", "Claim form", "Opening hours"],
    load: () => import("@/templates/lost-property/LostPropertyTemplate"),
  },
  {
    id: "camera-repair",
    name: "Camera Repair",
    description:
      "A repair shop. Tick what is broken and it prices the job; point at the bench photo to see what each part needs.",
    stack: [],
    sections: ["Photo hero", "Price estimate", "Bench photo", "Opening hours"],
    load: () => import("@/templates/camera-repair/CameraRepairTemplate"),
  },
  {
    id: "coast-journal",
    name: "Coast Journal",
    description:
      "A printed journal on screen: black and white photographs, a contents page that turns, and a long read.",
    stack: ["Film Strip"],
    sections: ["Cover", "Contents", "Long read", "Film strip", "Order"],
    load: () => import("@/templates/coast-journal/CoastJournalTemplate"),
  },
  {
    id: "ai-saas",
    name: "AI SaaS",
    description:
      "A contract tracker that opens on the product. Search, filter, read the clause and draft the notice.",
    stack: [],
    sections: ["Working app window", "Notice calendar", "Pricing table", "Trial form"],
    load: () => import("@/templates/ai-saas/AiSaasTemplate"),
  },
  {
    id: "web3-launch",
    name: "Web3 Launch",
    description:
      "A token swap that does the maths. Type an amount and watch the order split across three pools.",
    stack: [],
    sections: ["Swap", "Route diagram", "Pools", "Source"],
    load: () => import("@/templates/web3-launch/Web3LaunchTemplate"),
  },
  {
    id: "developer-portfolio",
    name: "Developer Portfolio",
    description:
      "A quiet personal site where the work is running code instead of screenshots.",
    stack: ["Topographic Lines", "Kanban Board", "Globe", "Morph Slider"],
    sections: ["About", "Live work", "Older work", "Office"],
    load: () => import("@/templates/developer-portfolio/DeveloperPortfolioTemplate"),
  },
  {
    id: "chaos-showcase",
    name: "Chaos Showcase",
    description:
      "An endless photo wall to drag around, then stacked cars, a depth carousel and a cursor that paints.",
    stack: ["Sticky Stack", "Depth Carousel", "Trail Cursor", "Card 3D"],
    sections: ["Photo wall", "Sticky stack", "Carousel", "Contact"],
    load: () => import("@/templates/chaos-showcase/ChaosShowcaseTemplate"),
  },
];

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}
