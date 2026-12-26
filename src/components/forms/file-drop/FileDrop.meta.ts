import type { ComponentMeta } from "@/types/component";

export const fileDropMeta: ComponentMeta = {
  id: "file-drop",
  name: "File Drop",
  description: "Drop files or press to choose. Pictures show themselves, and a file that is too big says why it was left out.",
  category: "form",
  tags: [
    "upload",
    "file",
    "dropzone",
    "drag",
    "input",
    "form",
    "image"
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
      name: "label",
      type: "string",
      default: "\"Drop files here\""
    },
    {
      name: "accept",
      type: "string",
      default: "undefined",
      description: "Same as the input attribute, such as image/* or .pdf."
    },
    {
      name: "maxSize",
      type: "number",
      default: "5",
      description: "Megabytes for one file."
    },
    {
      name: "maxFiles",
      type: "number",
      default: "4"
    },
    {
      name: "onChange",
      type: "(files: File[]) => void",
      default: "undefined"
    }
  ],
  a11y: [
    "The whole area is the label of a real file input, so it works from the keyboard.",
    "Refused files are read out."
  ],
  notes: [
    "It only collects files. Send them yourself from onChange."
  ]
};
