import type { ComponentMeta } from "@/types/component";

export const elasticSliderMeta: ComponentMeta = {
  id: "elastic-slider",
  name: "Elastic Slider",
  description: "A slider whose line bends under the handle and settles when you let go. The value rides on top.",
  category: "form",
  tags: [
    "slider",
    "range",
    "input",
    "form",
    "spring",
    "drag",
    "elastic"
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
      name: "label",
      type: "string"
    },
    {
      name: "value",
      type: "number",
      default: "undefined",
      description: "Leave out to let it keep its own value."
    },
    {
      name: "defaultValue",
      type: "number",
      default: "50"
    },
    {
      name: "min",
      type: "number",
      default: "0"
    },
    {
      name: "max",
      type: "number",
      default: "100"
    },
    {
      name: "step",
      type: "number",
      default: "1"
    },
    {
      name: "format",
      type: "(value: number) => string",
      default: "String"
    },
    {
      name: "onChange",
      type: "(value: number) => void",
      default: "undefined"
    }
  ],
  usage: "<ElasticSlider label=\"Volume\" defaultValue={40} />",
  a11y: [
    "A native range input does the work: arrow keys, Home, End and touch all behave as usual."
  ]
};
