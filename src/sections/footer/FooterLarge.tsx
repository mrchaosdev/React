import { Container } from "@/components/ui/container/Container";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";

export type FooterLargeProps = {
  brand?: string;
  statement?: string;
  columns?: { title: string; links: { label: string; href: string }[] }[];
  note?: string;
};

const link = (label: string) => ({ label, href: `#${label.toLowerCase().replace(/\s+/g, "-")}` });

const DEFAULT_COLUMNS = [
  { title: "Library", links: ["Components", "Sections", "Templates", "Playground"].map(link) },
  { title: "Learn", links: ["Getting started", "Conventions", "Performance"].map(link) },
  { title: "Project", links: ["Lab", "License", "Credits"].map(link) },
];

/** Tall footer: statement and link columns, a the name at full width over a pointer-lit dot field. */
export function FooterLarge({
  brand = "Chaos UI",
  statement = "Components you own, not a package you wait on.",
  columns = DEFAULT_COLUMNS,
  note = "Placeholder legal line.",
}: FooterLargeProps) {
  return (
    <footer className="w-full overflow-hidden border-t border-[var(--border)] bg-[var(--surface)]">
      <Container className="grid gap-12 py-10 md:grid-cols-[2fr_3fr] md:py-14">
        <p className="max-w-sm font-display text-3xl leading-tight font-bold text-balance break-words">{statement}</p>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title} className="min-w-0">
              <h2 className="text-sm font-semibold break-words">{column.title}</h2>
              <ul className="mt-3 space-y-1">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="inline-block py-1 text-sm break-words text-[var(--muted)] underline-offset-4 hover:text-[var(--foreground)] hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </Container>

      <div className="@container relative overflow-hidden border-t border-[var(--border)]">
        <DotGrid spotlight size={16} dotSize={1.5} color="var(--primary)" />
        <p
          translate="no"
          className="pointer-events-none relative px-4 py-4 text-center font-display text-[19cqw] leading-none font-extrabold tracking-[-0.05em] whitespace-nowrap"
        >
          {brand}
        </p>
      </div>

      <Container className="border-t border-[var(--border)] py-5 text-sm text-[var(--muted)]">
        © {new Date().getFullYear()} {brand}. {note}
      </Container>
    </footer>
  );
}

export default FooterLarge;
