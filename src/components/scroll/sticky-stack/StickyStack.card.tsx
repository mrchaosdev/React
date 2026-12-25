import { useRef } from "react";
import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import { StickyStack } from "./StickyStack";

const CARDS = [
  { title: "Pin", tone: "var(--primary)" },
  { title: "Shrink", tone: "var(--secondary)" },
  { title: "Stack", tone: "var(--accent)" },
];

export default function StickyStackCard() {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <AutoScroll>
      <div ref={ref} className="h-full overflow-y-auto px-8 pt-6">
        <StickyStack top={24} offset={18} scaleStep={0.06} container={ref}>
          {CARDS.map((card) => (
            <div
              key={card.title}
              className="mb-6 h-48 rounded-[var(--radius-md)] border border-[var(--border-strong)] p-6 text-2xl font-semibold"
              style={{ background: `color-mix(in oklab, ${card.tone} 30%, var(--surface))` }}
            >
              {card.title}
            </div>
          ))}
        </StickyStack>
        <div className="h-32" />
      </div>
    </AutoScroll>
  );
}
