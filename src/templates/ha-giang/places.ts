export type Stop = {
  name: string;
  km: number;
  metres: number;
  day: string;
  title: string;
  body: string;
  land: { rise: number; left: number; right: number; karst: number; band: number; village: number; pine: number };
  sky: { top: string; low: string; fog: string; sun: string; field: string; height: number; turn: number; night: number };
};

/**
 * Distances and heights are rounded: roads get rebuilt and every phone gives a slightly different number.
 * `land` shapes the ground around the stop, `sky` sets the hour.
 */
export const STOPS: Stop[] = [
  {
    name: "Hà Giang", km: 0, metres: 100, day: "Day 1, 08:00", title: "", body: "",
    land: { rise: 0, left: 34, right: 26, karst: 0.1, band: 1, village: 0.5, pine: 0.15 },
    sky: { top: "#5d86c4", low: "#ffd2a6", fog: "#f3c6ab", sun: "#ffe2b8", field: "#6fae4e", height: 0.16, turn: -0.5, night: 0 },
  },
  {
    name: "Quản Bạ", km: 46, metres: 900, day: "Day 1, 11:00", title: "Quản Bạ",
    body: "The first long climb ends at Heaven’s Gate. Below you are two round green hills that everybody here calls the Fairy Bosom.",
    land: { rise: 16, left: 46, right: 20, karst: 0.35, band: 1, village: 0.25, pine: 0.1 },
    sky: { top: "#3f93d1", low: "#dff1e6", fog: "#cfe8e2", sun: "#fff6dc", field: "#6fa843", height: 0.75, turn: -0.9, night: 0 },
  },
  {
    name: "Yên Minh", km: 100, metres: 400, day: "Day 1, 16:00", title: "Yên Minh",
    body: "The road drops through pine woods. You sleep here the first night, in a wooden house with a family.",
    land: { rise: 9, left: 40, right: 34, karst: 0.1, band: 0.25, village: 0.3, pine: 1 },
    sky: { top: "#3d86b0", low: "#f3e7b8", fog: "#cddcb8", sun: "#ffe9ad", field: "#5f9a44", height: 0.42, turn: 0.8, night: 0 },
  },
  {
    name: "Đồng Văn", km: 146, metres: 1000, day: "Day 2, 11:00", title: "Đồng Văn",
    body: "Nothing but grey limestone for 30 km. In October and November the fields between the rocks turn pink with buckwheat flowers.",
    land: { rise: 24, left: 74, right: 58, karst: 1, band: 0.8, village: 0.6, pine: 0 },
    sky: { top: "#5b93bd", low: "#f4ecd9", fog: "#dfdccf", sun: "#fff3d6", field: "#e58aa8", height: 0.8, turn: 0.4, night: 0 },
  },
  {
    name: "Mã Pí Lèng", km: 160, metres: 1500, day: "Day 2, 16:30", title: "Mã Pí Lèng",
    body: "The road is cut into a cliff, with the Nho Quế river about 800 metres below. Go slowly and stop often. This is what you came for.",
    land: { rise: 46, left: 96, right: -104, karst: 0.9, band: 0.1, village: 0, pine: 0 },
    sky: { top: "#3d86ad", low: "#ffd98c", fog: "#f0d3a8", sun: "#ffd07a", field: "#7f9f4a", height: 0.55, turn: -1.25, night: 0 },
  },
  {
    name: "Mèo Vạc", km: 168, metres: 900, day: "Day 2, 18:00", title: "Mèo Vạc",
    body: "Corn wine, hot soup and a bed. If it is Saturday, get up at five for the Sunday market.",
    land: { rise: 26, left: 66, right: 42, karst: 0.8, band: 0.5, village: 1, pine: 0 },
    sky: { top: "#3b3f86", low: "#ff9a63", fog: "#d9777a", sun: "#ff8f5a", field: "#8d8f4a", height: 0.05, turn: 0.15, night: 0.45 },
  },
  {
    name: "Du Già", km: 240, metres: 500, day: "Day 3, 19:00", title: "Du Già",
    body: "Swim under a waterfall, then eat with everyone at one long table. On day four it is 100 km back to the city.",
    land: { rise: 6, left: 40, right: 30, karst: 0.3, band: 1, village: 0.8, pine: 0.1 },
    sky: { top: "#0a1233", low: "#2c3b6e", fog: "#1f2b56", sun: "#9fb4ff", field: "#6b8a5a", height: 0.5, turn: -0.4, night: 1 },
  },
];
export const TOTAL_KM = 350;
