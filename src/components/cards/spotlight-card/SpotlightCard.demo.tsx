import { Cpu, Layers, Zap } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";

const CARDS = [
  { icon: Layers, title: "Composed", body: "Tilt, glow border and spotlight in one wrapper.", beam: false },
  { icon: Zap, title: "With beam", body: "Add the travelling border light on top.", beam: true },
  { icon: Cpu, title: "Flat", body: "Turn the layers off for a plain surface.", beam: false },
];

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {CARDS.map((card, index) => (
        <SpotlightCard
          key={card.title}
          beam={card.beam}
          tilt={index !== 2}
          glow={index !== 2}
          color={index === 1 ? "var(--secondary)" : "var(--primary)"}
        >
          <card.icon className="size-5 text-[var(--primary)]" />
          <h3 className="mt-4 text-sm font-semibold">{card.title}</h3>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            {card.body}
          </p>
        </SpotlightCard>
      ))}
    </div>
  );
}
