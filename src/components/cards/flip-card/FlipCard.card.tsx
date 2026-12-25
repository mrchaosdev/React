import { FlipCard } from "./FlipCard";

function Face({ label, tone }: { label: string; tone: string }) {
  return (
    <div
      className="grid size-full place-items-center rounded-[var(--radius-md)] border border-[var(--border)] text-lg font-semibold"
      style={{ background: `color-mix(in oklab, ${tone} 18%, var(--surface))` }}
    >
      {label}
    </div>
  );
}

export default function FlipCardCard() {
  return (
    <div className="flex h-[300px] w-[480px] items-center justify-center gap-6">
      {(["var(--primary)", "var(--accent)"] as const).map((tone, i) => (
        <FlipCard
          key={tone}
          className="h-52 w-48"
          front={<Face label={i ? "Back to front" : "Hover to flip"} tone={tone} />}
          back={<Face label="Back" tone="var(--secondary)" />}
        />
      ))}
    </div>
  );
}
