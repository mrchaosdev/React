import type { ComponentMeta } from "@/types/component";

export const slideButtonMeta: ComponentMeta = {
  id: "slide-button",
  name: "Slide Button",
  description: "Slide the handle all the way across to say yes. Let go early and it runs back.",
  category: "button",
  tags: [
    "button",
    "slide",
    "swipe",
    "confirm",
    "drag",
    "payment"
  ],
  engine: "motion",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [
    "lucide-react",
    "motion"
  ],
  props: [
    {
      name: "children",
      type: "string",
      description: "What sliding does, such as Slide to pay."
    },
    {
      name: "doneLabel",
      type: "string",
      default: "\"Done\""
    },
    {
      name: "onConfirm",
      type: "() => void",
      default: "undefined"
    }
  ],
  usage: "<SlideButton>Slide to pay</SlideButton>",
  a11y: [
    "A native range input sits underneath: End or the right arrow confirms it from the keyboard."
  ]
};
