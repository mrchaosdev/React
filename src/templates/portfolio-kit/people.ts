export type Job = "designer" | "developer" | "photographer" | "writer" | "modeller" | "filmmaker" | "musician" | "architect";
export type Page = { paper: string; accent: string; text: Record<string, string> };

export const JOBS: { id: Job; label: string }[] = [
  { id: "designer", label: "Designer" },
  { id: "developer", label: "Developer" },
  { id: "photographer", label: "Photographer" },
  { id: "writer", label: "Writer" },
  { id: "modeller", label: "3D artist" },
  { id: "filmmaker", label: "Filmmaker" },
  { id: "musician", label: "Musician" },
  { id: "architect", label: "Architect" },
];

/**
 * Everything you can change on the page. Edit it here, or press "Edit text" on the page
 * and paste what "Copy settings" gives you over this object.
 */
export const PEOPLE: Record<Job, Page> = {
  designer: {
    paper: "#ffcb1f",
    accent: "#d9230f",
    text: {
      name: "Odile Marchetti",
      intro: "I design record sleeves, posters and packaging. I work from Marseille, mostly for people who make things in small numbers.",
      about: "I was a printer for six years before I was a designer, so I start with the paper and the ink. You get two ideas, both finished enough to hold, and we choose one together.",
      email: "odile@example.com",
      now: "Free from March",
    },
  },
  developer: {
    paper: "#dfe7ee",
    accent: "#1a43e0",
    text: {
      name: "Idris Falk",
      intro: "I write the parts of an app that have to be right: routing, syncing and billing. These three projects run in the page, so try them.",
      job1: "2023 to now", job1text: "Backend lead at Northbound, a delivery company with 400 vans",
      job2: "2019 to 2023", job2text: "Payments engineer at Till, where I looked after the ledger",
      job3: "2016 to 2019", job3text: "First engineer at Saltbox, a stock app for small shops",
      email: "idris@example.com",
      hire: "Hiring a backend engineer?",
    },
  },
  photographer: {
    paper: "#0b0b0b",
    accent: "#ff3b1f",
    text: {
      name: "Runa Aldous",
      intro: "Photographs of coasts and streets, for books, magazines and walls.",
      prints: "Prints are made to order in three sizes. Circle the frames you like and I will send you a price.",
      email: "runa@example.com",
    },
  },
  writer: {
    paper: "#ffffff",
    accent: "#b3122e",
    text: {
      name: "Tomasz Wren",
      intro: "Short essays about ordinary things. Here are the first lines. Press one to keep reading.",
      about: "I write for magazines and radio, and I edit other people’s essays two days a week. If you have a draft that is nearly there, send it to me.",
      email: "tomasz@example.com",
    },
  },
  modeller: {
    paper: "#8f979c",
    accent: "#ffe14a",
    text: {
      name: "Jun Halloran",
      intro: "I model products for shops and films. Turn them round, move the light or look at the wireframe.",
      about: "Send me drawings, photos or the real thing in a box. A product takes about a week, and you get the working file as well as the web version.",
      email: "jun@example.com",
    },
  },
  filmmaker: {
    paper: "#123a31",
    accent: "#ff7a4d",
    text: {
      name: "Ines Marlow",
      intro: "I direct films about people who stay too long. This one is eight seconds. Press play, or drag along the strip.",
      email: "ines@example.com",
    },
  },
  musician: {
    paper: "#36d27c",
    accent: "#0f2f8a",
    text: {
      name: "Paper Round",
      intro: "House music made by two people, one drum machine and a lot of tape.",
      about: "We are Bea and Tunde. We met delivering newspapers at five in the morning, and most of our songs are still about that speed.",
      email: "hello@paperround.example",
    },
  },
  architect: {
    paper: "#eceeec",
    accent: "#c23b22",
    text: {
      name: "Signe Bakker",
      intro: "I design small houses that are cheap to heat. Most of them are under 150 square metres.",
      about: "I take on four houses a year and draw all of them myself. Send me a photo of your site and tell me who will live there.",
      email: "signe@example.com",
    },
  },
};
