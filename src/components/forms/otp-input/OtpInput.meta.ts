import type { ComponentMeta } from "@/types/component";

export const otpInputMeta: ComponentMeta = {
  id: "otp-input",
  name: "OTP Input",
  description: "A box for each digit of a code, with one real input underneath, so pasting and phone autofill both work.",
  category: "form",
  tags: [
    "otp",
    "pin",
    "code",
    "verification",
    "input",
    "form",
    "login",
    "2fa"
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
      name: "length",
      type: "number",
      default: "6"
    },
    {
      name: "onComplete",
      type: "(code: string) => boolean | void | Promise<boolean | void>",
      default: "undefined",
      description: "Return false when the code is wrong: the boxes shake and empty."
    },
    {
      name: "label",
      type: "string",
      default: "\"Code from your message\""
    }
  ],
  a11y: [
    "One labelled input, so screen readers hear a normal field.",
    "The result is announced, not only shown by colour."
  ]
};
