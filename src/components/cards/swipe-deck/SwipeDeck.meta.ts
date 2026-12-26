import type { ComponentMeta } from "@/types/component";

export const swipeDeckMeta: ComponentMeta = {
  id: "swipe-deck",
  name: "Swipe Deck",
  description: "A pile of cards you throw left or right. Buttons and arrow keys do the same, and undo brings the last one back.",
  category: "card",
  tags: [
    "card",
    "swipe",
    "deck",
    "drag",
    "stack",
    "tinder",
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
      name: "cards",
      type: "{ id: string; content: ReactNode }[]"
    },
    {
      name: "leftLabel",
      type: "string",
      default: "\"No\""
    },
    {
      name: "rightLabel",
      type: "string",
      default: "\"Yes\""
    },
    {
      name: "onSwipe",
      type: "(id: string, side: \"left\" | \"right\") => void",
      default: "undefined"
    },
    {
      name: "empty",
      type: "ReactNode",
      default: "\"That was the last one.\""
    }
  ],
  usage: "<SwipeDeck cards={[{ id: \"a\", content: \"First\" }, { id: \"b\", content: \"Second\" }]} />",
  a11y: [
    "Two labelled buttons do what the swipe does.",
    "Only the top card can be reached; what happened is announced."
  ]
};
