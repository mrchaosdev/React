import type { ComponentMeta } from "@/types/component";

export const toastStackMeta: ComponentMeta = {
  id: "toast-stack",
  name: "Toast Stack",
  description: "Short messages that pile up in the corner. Point at the pile to fan it out, swipe one away, or press undo.",
  category: "overlay",
  tags: [
    "toast",
    "notification",
    "message",
    "alert",
    "snackbar",
    "stack",
    "swipe",
    "undo"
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
      name: "position",
      type: "\"right\" | \"center\"",
      default: "\"right\""
    },
    {
      name: "duration",
      type: "number",
      default: "5",
      description: "Seconds on screen. The clock stops while you point at the pile."
    },
    {
      name: "contained",
      type: "boolean",
      default: "false",
      description: "Sit inside the nearest positioned box instead of the window."
    }
  ],
  usage: "<>\n  <button onClick={() => toast(\"Saved\")}>Save</button>\n  <ToastStack />\n</>",
  a11y: [
    "Messages are announced politely and never take focus.",
    "Time stops while the pile is hovered or focused, so an action can be reached."
  ],
  notes: [
    "Put one ToastStack near the root, then call toast(text, options) from anywhere. Import it from the same file."
  ]
};
