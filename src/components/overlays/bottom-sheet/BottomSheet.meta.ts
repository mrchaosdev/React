import type { ComponentMeta } from "@/types/component";

export const bottomSheetMeta: ComponentMeta = {
  id: "bottom-sheet",
  name: "Bottom Sheet",
  description: "A panel that comes up from the bottom edge. Drag it down, press outside or press Escape to put it away.",
  category: "overlay",
  tags: [
    "sheet",
    "drawer",
    "modal",
    "dialog",
    "popup",
    "overlay",
    "mobile",
    "drag"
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
      name: "open",
      type: "boolean"
    },
    {
      name: "onClose",
      type: "() => void"
    },
    {
      name: "title",
      type: "string"
    },
    {
      name: "children",
      type: "ReactNode"
    }
  ],
  usage: "const [open, setOpen] = useState(false);\n<>\n  <button onClick={() => setOpen(true)}>Open</button>\n  <BottomSheet open={open} onClose={() => setOpen(false)} title=\"Share\">\n    Content\n  </BottomSheet>\n</>",
  a11y: [
    "A native dialog: focus stays inside, Escape closes it and focus goes back to where it was.",
    "The page behind does not scroll."
  ]
};
