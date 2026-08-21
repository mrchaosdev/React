import { Container } from "./Container";

export default function ContainerDemo() {
  return (
    <div className="w-full space-y-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Container key={size} size={size}>
          <div className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] px-4 py-3 text-xs text-[var(--muted)]">
            size=&quot;{size}&quot;
          </div>
        </Container>
      ))}
    </div>
  );
}
