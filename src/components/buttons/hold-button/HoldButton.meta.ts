import type { ComponentMeta } from "@/types/component";

export const holdButtonMeta: ComponentMeta = {
  id: "hold-button",
  name: "Hold Button",
  description:
    "Press-and-hold confirmation button. A CSS-driven fill bar tracks the hold; releasing early cancels it.",
  category: "button",
  tags: ["button", "hold", "confirm", "press", "delete"],
  engine: "css",
  difficulty: "medium",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: false,
  dependencies: ["lucide-react"],
  props: [
    { name: "children", type: "ReactNode", description: "Button label." },
    { name: "duration", type: "number", default: "1.2", description: "Seconds to hold before confirming." },
    { name: "onConfirm", type: "() => void" },
    { name: "confirmLabel", type: "ReactNode", default: '"Confirmed"' },
    { name: "color", type: "string", default: "var(--primary)" },
  ],
  notes: [
    "Once confirmed the button stays in its confirmed state — typically the caller unmounts or replaces it.",
    "Not gated by reduced motion: the fill is functional feedback for a timed action, not decoration.",
  ],
};
