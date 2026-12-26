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
    id: "floor-six",
    name: "Floor Six",
    description:
      "Tell the lead agent what you need, say yes to the task board and watch five others make it, check it and put it together. Connect your own Claude key and data, or switch to the 3 am cornfield.",
    stack: [],
    sections: ["Chat with the lead", "Task board", "Terminal", "Files", "Timesheet", "Roles and models", "Your API", "Questions", "Sign-up"],
    load: () => import("@/templates/floor-six/FloorSixTemplate"),
  },
  {
    id: "noodle-run",
    name: "Noodle Run",
    description:
      "A photo comic you scroll sideways. An old moped carries your soup across every panel, and the bowl, chilli and name you pick change the story.",
    stack: [],
    sections: ["Cover", "Story", "Menu", "Delivery range", "Ride", "Questions", "Order", "Find us"],
    load: () => import("@/templates/noodle-run/NoodleRunTemplate"),
  },
  {
    id: "crease",
    name: "Crease",
    description:
      "A paper shop. The first screen is a sheet of paper: scroll and it folds itself into an aeroplane, then flies down the page.",
    stack: [],
    sections: ["Folding hero", "Papers", "Three folds", "Throwing test", "Sizes and prices", "Questions"],
    load: () => import("@/templates/crease/CreaseTemplate"),
  },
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
      "A repair shop. Finish a sentence about your camera to get a price, then watch a lens come apart.",
    stack: [],
    sections: ["Photo hero", "Price sentence", "Lens teardown", "Bench photo", "Opening hours"],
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
      "A contract tracker you can use in the page. The price list and the sign-up form are the company’s own contract, marked up.",
    stack: [],
    sections: ["Rendered hero", "Working app", "Notice dates", "Own contract"],
    load: () => import("@/templates/ai-saas/AiSaasTemplate"),
  },
  {
    id: "web3-launch",
    name: "Web3 Launch",
    description:
      "A token swap that does the maths. Drag the chart to see what a big order loses in one pool and in three.",
    stack: [],
    sections: ["Swap", "Route diagram", "Cost chart", "Pools", "Source"],
    load: () => import("@/templates/web3-launch/Web3LaunchTemplate"),
  },
  {
    id: "developer-portfolio",
    name: "Developer Portfolio",
    description:
      "A small live website you are asked to break. Switch its machines off and watch the traffic find another way.",
    stack: [],
    sections: ["Live cluster", "Request graph", "Four bad nights", "Contact"],
    load: () => import("@/templates/developer-portfolio/DeveloperPortfolioTemplate"),
  },
  {
    id: "chaos-showcase",
    name: "Chaos Showcase",
    description:
      "A print shop where a number picks the poster and one slider takes it from tidy to chaos. Download what you make.",
    stack: [],
    sections: ["Press", "Four rules", "Poster wall", "Size on a wall"],
    load: () => import("@/templates/chaos-showcase/ChaosShowcaseTemplate"),
  },
];

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}
