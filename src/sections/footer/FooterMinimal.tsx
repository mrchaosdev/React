import { Github, Twitter } from "lucide-react";
import { Container } from "@/components/ui/container/Container";

export type FooterMinimalProps = {
  brand?: string;
  columns?: { title: string; links: string[] }[];
  note?: string;
};

const DEFAULT_COLUMNS = [
  { title: "Library", links: ["Components", "Sections", "Templates", "Playground"] },
  { title: "Learn", links: ["Getting started", "Conventions", "Performance", "Changelog"] },
  { title: "More", links: ["Lab", "Roadmap", "License", "Credits"] },
];

export function FooterMinimal({
  brand = "Chaos UI",
  columns = DEFAULT_COLUMNS,
  note = "Built for one person, shared anyway.",
}: FooterMinimalProps) {
  return (
    <footer className="relative isolate w-full overflow-hidden border-t border-[var(--border)] pt-10 pb-8 md:pt-14">
      <Container className="relative">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center bg-[var(--primary)] text-[13px] font-black text-[var(--on-primary)]">
                C
              </span>
              <span className="text-sm font-semibold">{brand}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              {note}
            </p>
            <div className="mt-5 flex gap-2">
              {(
                [
                  ["GitHub", Github],
                  ["Twitter", Twitter],
                ] as const
              ).map(([name, Icon]) => (
                <a
                  key={name}
                  href="#"
                  aria-label={name}
                  className="grid size-9 place-items-center rounded-[var(--radius-sm)] border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                >
                  <Icon aria-hidden className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-semibold">{column.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link}>
                    <a
                      href={`#${link.toLowerCase().replace(/\s+/g, "-")}`}
                      className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {brand}
          </span>
          <span>No backend, no database.</span>
        </div>
      </Container>
    </footer>
  );
}

export default FooterMinimal;
