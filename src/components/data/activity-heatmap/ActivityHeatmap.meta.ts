import type { ComponentMeta } from "@/types/component";

export const activityHeatmapMeta: ComponentMeta = {
  id: "activity-heatmap",
  name: "Activity Heatmap",
  description: "A square for every day of the past months, darker on busy days. Point at one, or walk through them with the arrow keys.",
  category: "data",
  tags: [
    "heatmap",
    "calendar",
    "activity",
    "contributions",
    "chart",
    "data",
    "grid",
    "habit"
  ],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [],
  props: [
    {
      name: "data",
      type: "Record<string, number>",
      description: "Counts by day, with keys such as 2026-03-14."
    },
    {
      name: "weeks",
      type: "number",
      default: "26"
    },
    {
      name: "end",
      type: "Date",
      default: "today"
    },
    {
      name: "unit",
      type: "string",
      default: "\"entries\""
    },
    {
      name: "color",
      type: "string",
      default: "var(--primary)"
    }
  ],
  usage: "<ActivityHeatmap data={{ \"2026-03-14\": 3 }} />",
  a11y: [
    "One tab stop, then arrow keys move by day and by week.",
    "The day and its count are written out above the grid and announced."
  ],
  notes: [
    "Days with no entry in data count as zero."
  ]
};
