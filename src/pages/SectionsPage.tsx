import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { sections } from "@/registry/sections";
import { sectionNav } from "@/registry/navigation";
import { Reveal } from "@/components/scroll/reveal/Reveal";

export default function SectionsPage() {
  const groups = sectionNav();
  const byId = new Map(sections.map((section) => [section.id, section]));

  return (
    <div className="py-8 sm:py-10">
      <header className="mb-10">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
          Library
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Sections
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          {sections.length} full-width blocks assembled from the component
          library. Open one for a live preview and its source — the same file
          the templates import.
        </p>
      </header>

      <div className="space-y-10">
        {groups.map((group) => (
          <section key={group.id}>
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
              {group.label}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item, index) => {
                const section = byId.get(item.id);
                if (!section) return null;
                return (
                  <Reveal key={item.id} delay={index * 0.04}>
                    <Link
                      to={item.to}
                      className="group flex h-full flex-col rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold tracking-tight">
                          {section.name}
                        </h3>
                        <ArrowUpRight className="size-4 shrink-0 text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--primary)]" />
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                        {section.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {section.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
