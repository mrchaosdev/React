import type { ComponentMeta } from "@/types/component";

export const tagInputMeta: ComponentMeta = {
  id: "tag-input",
  name: "Tag Input",
  description: "Type and press Enter or comma to make a tag. Paste a list to get them all, and a repeat makes the first one jump.",
  category: "form",
  tags: [
    "tags",
    "chips",
    "input",
    "form",
    "multi-select",
    "tokens"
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
      type: "string"
    },
    {
      name: "defaultValue",
      type: "string[]",
      default: "[]"
    },
    {
      name: "suggestions",
      type: "string[]",
      default: "[]"
    },
    {
      name: "max",
      type: "number",
      default: "12"
    },
    {
      name: "onChange",
      type: "(tags: string[]) => void",
      default: "undefined"
    }
  ],
  usage: "<TagInput label=\"Skills\" suggestions={[\"React\", \"Motion\"]} />",
  a11y: [
    "Each tag has its own remove button.",
    "Backspace in an empty box takes out the last tag, and changes are announced."
  ]
};
