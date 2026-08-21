import { FlipCard } from "./FlipCard";

function Face({ label, tone }: { label: string; tone: string }) {
  return (
    <div
      className="grid size-full place-items-center rounded-[var(--radius-md)] border border-[var(--border)] text-center"
      style={{ background: `color-mix(in oklab, ${tone} 18%, var(--surface))` }}
    >
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}

export default function FlipCardDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <FlipCard
        className="h-40 w-56"
        front={<Face label="Hover to flip" tone="var(--primary)" />}
        back={<Face label="Here's the back" tone="var(--secondary)" />}
      />
      <FlipCard
        className="h-40 w-56"
        trigger="click"
        direction="vertical"
        front={<Face label="Click to flip" tone="var(--accent)" />}
        back={<Face label="Vertical axis" tone="var(--primary)" />}
      />
    </div>
  );
}
