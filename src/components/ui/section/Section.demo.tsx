import { Section } from "./Section";

export default function SectionDemo() {
  return (
    <Section
      className="!py-6"
      eyebrow="Primitives"
      title="Sections carry the rhythm"
      description="Eyebrow, title and description are optional — pass none and you get spacing only."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-20 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)]"
          />
        ))}
      </div>
    </Section>
  );
}
