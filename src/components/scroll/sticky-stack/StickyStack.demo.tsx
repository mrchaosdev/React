import { useRef } from "react";
import { StickyStack } from "./StickyStack";

const CARDS = [
  { title: "Pin", body: "Each card sticks at its own offset.", tone: "var(--primary)" },
  { title: "Shrink", body: "The one behind scales down as the next covers it.", tone: "var(--secondary)" },
  { title: "Stack", body: "Add a card and the maths still works.", tone: "var(--accent)" },
];

export default function StickyStackDemo() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="max-h-[70vh] w-full overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-6"
    >
      <p className="pb-6 text-center font-mono text-xs text-[var(--muted)]">
        scroll inside this panel
      </p>
      <StickyStack top={24} container={scrollRef}>
        {CARDS.map((card) => (
          <div
            key={card.title}
            className="mb-6 h-56 rounded-[var(--radius-lg)] border border-[var(--border)] p-8"
            style={{
              background: `linear-gradient(140deg, color-mix(in oklab, ${card.tone} 22%, var(--surface)), var(--surface))`,
            }}
          >
            <h3 className="text-xl font-semibold tracking-tight">{card.title}</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">{card.body}</p>
          </div>
        ))}
      </StickyStack>
      <div className="h-[30vh]" />
    </div>
  );
}
