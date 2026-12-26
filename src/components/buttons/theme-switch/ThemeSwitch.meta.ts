import type { ComponentMeta } from "@/types/component";

export const themeSwitchMeta: ComponentMeta = {
  id: "theme-switch",
  name: "Theme Switch",
  description: "A sun that turns into a moon, and the new colours spread over the page from the button.",
  category: "button",
  tags: [
    "theme",
    "dark",
    "light",
    "mode",
    "toggle",
    "switch",
    "button",
    "sun",
    "moon"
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
      name: "dark",
      type: "boolean",
      description: "Which mode is on now."
    },
    {
      name: "onChange",
      type: "(dark: boolean) => void",
      description: "Switch your theme here, for example by changing the class on <html>."
    },
    {
      name: "reveal",
      type: "boolean",
      default: "true",
      description: "Spread the new colours from the button. Needs view transitions; without them it just switches."
    }
  ],
  usage: "const [dark, setDark] = useState(true);\n<ThemeSwitch dark={dark} onChange={setDark} />",
  a11y: [
    "A real switch with an on and off state.",
    "With reduced motion it switches without the spread."
  ],
  notes: [
    "Give each ThemeSwitch the same dark value if you show more than one."
  ]
};
