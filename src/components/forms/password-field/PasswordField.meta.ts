import type { ComponentMeta } from "@/types/component";

export const passwordFieldMeta: ComponentMeta = {
  id: "password-field",
  name: "Password Field",
  description: "A new-password field that says what is still missing in plain words, and shows the letters when you ask.",
  category: "form",
  tags: [
    "password",
    "login",
    "signup",
    "strength",
    "input",
    "form",
    "auth"
  ],
  engine: "css",
  difficulty: "easy",
  status: "stable",
  performance: "light",
  mobile: "full",
  reducedMotion: true,
  dependencies: [
    "lucide-react"
  ],
  props: [
    {
      name: "label",
      type: "string",
      default: "\"New password\""
    },
    {
      name: "minLength",
      type: "number",
      default: "10"
    },
    {
      name: "onChange",
      type: "(password: string, good: boolean) => void",
      default: "undefined"
    }
  ],
  a11y: [
    "The advice is linked to the input and announced after a pause in typing.",
    "Password managers can fill it: it is one normal input."
  ],
  notes: [
    "The meter is a guide for people, not a security check. Compare against leaked passwords on your server."
  ]
};
