import type { ComponentMeta } from "@/types/component";

export const likeButtonMeta: ComponentMeta = {
  id: "like-button",
  name: "Like Button",
  description: "A heart that fills and throws a few sparks, next to a count that rolls to the new number.",
  category: "button",
  tags: [
    "like",
    "heart",
    "favourite",
    "button",
    "burst",
    "counter",
    "social"
  ],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [
    "motion"
  ],
  props: [
    {
      name: "count",
      type: "number",
      default: "0",
      description: "Likes from everybody else."
    },
    {
      name: "defaultLiked",
      type: "boolean",
      default: "false"
    },
    {
      name: "color",
      type: "string",
      default: "\"#f0476c\""
    },
    {
      name: "onChange",
      type: "(liked: boolean) => void",
      default: "undefined"
    }
  ],
  a11y: [
    "The button has a pressed state, and its name says how many likes there are."
  ]
};
