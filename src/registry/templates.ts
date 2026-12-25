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
    id: "halfspeed",
    name: "Halfspeed",
    description:
      "A music library with 48 songs that really play, written live by the browser. The page takes the colours of each record.",
    stack: [],
    sections: ["Player", "Record shelf", "Queue", "Song list", "Search"],
    load: () => import("@/templates/halfspeed/HalfspeedTemplate"),
  },
  {
    id: "texas-inference",
    name: "Texas Inference",
    description:
      "A product page for a GPU server. Scroll to take it apart, then check whether your model fits in its memory.",
    stack: [],
    sections: ["3D teardown", "Memory check", "GPU comparison", "Security", "Tamper demo", "Quote form"],
    load: () => import("@/templates/texas-inference/TexasInferenceTemplate"),
  },
  {
    id: "portfolio-kit",
    name: "Portfolio Kit",
    description:
      "Eight full portfolios in one: designer, developer, photographer, writer, 3D artist, filmmaker, musician and architect. Click text to change it.",
    stack: [],
    sections: ["Designer", "Developer", "Photographer", "Writer", "3D artist", "Filmmaker", "Musician", "Architect", "Page editor"],
    load: () => import("@/templates/portfolio-kit/PortfolioKitTemplate"),
  },
  {
    id: "ha-giang",
    name: "Ha Giang Loop",
    description:
      "Scroll to ride a motorbike through the mountains of northern Vietnam, from sunrise in the valley to stars over the rice.",
    stack: [],
    sections: ["3D ride", "Stops", "Day plan", "Seasons", "Booking"],
    load: () => import("@/templates/ha-giang/HaGiangTemplate"),
  },
  {
    id: "picture-house",
    name: "Picture House",
    description:
      "An old cinema you walk into by scrolling: off the street, through the foyer, down the aisle. Then pick a film and a seat.",
    stack: [],
    sections: ["Walk-in", "Programme", "Seat plan", "Find us"],
    load: () => import("@/templates/picture-house/PictureHouseTemplate"),
  },
  {
    id: "rooftop",
    name: "Rooftop",
    description:
      "A solar installer. Scrolling is the clock: one house from sunrise to midnight, with the power it makes and uses.",
    stack: [],
    sections: ["One day", "Estimate", "Three visits", "Survey"],
    load: () => import("@/templates/rooftop/RooftopTemplate"),
  },
  {
    id: "wren-radio",
    name: "Wren Radio",
    description:
      "One product, one live 3D model carried down the page. Turn it, tune it, hear it, repaint it, buy it.",
    stack: [],
    sections: ["Hero", "Tuning", "Round the back", "Order"],
    load: () => import("@/templates/wren-radio/WrenRadioTemplate"),
  },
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
      "A contract tracker you can use in the page. Search, read the clause, then edit and copy the letter that ends it.",
    stack: [],
    sections: ["Rendered hero", "Working app", "Notice dates", "Questions", "Pricing table", "Trial form"],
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
      "Four projects shown as Blender objects. The tide app and the calendar have working screens.",
    stack: ["Kanban Board", "Topographic Lines", "Globe"],
    sections: ["Intro", "Projects", "Client work", "Experiments", "Contact"],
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
