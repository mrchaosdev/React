import { Link, useSearchParams } from "react-router-dom";
import { sectionGroups, sections } from "@/registry/sections";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { SectionFrame } from "@/components/site/sections/SectionFrame";

const label = (group: string) => SECTION_GROUP_LABELS[group] ?? group;

export default function SectionsPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("family") ?? "";
  const family = sectionGroups.includes(requested) ? requested : "";
  const shown = family ? sections.filter((section) => section.group === family) : sections;

  const chips = [
    { id: "", name: "All", count: sections.length },
    ...sectionGroups.map((group) => ({
      id: group,
      name: label(group),
      count: sections.filter((section) => section.group === group).length,
    })),
  ];

  return (
    <div className="py-6 sm:py-8">
      <header>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">Sections</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-[var(--muted)]">
          {sections.length} page blocks built from the component library. Each preview is the running
          code at a 1280px screen; open one to resize it and take the source.
        </p>
      </header>

      <div
        role="group"
        aria-label="Filter by family"
        className="mt-6 flex flex-wrap gap-x-1 gap-y-2 border-b border-[var(--border)] pb-4"
      >
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            aria-pressed={chip.id === family}
            onClick={() => setParams(chip.id ? { family: chip.id } : {}, { replace: true })}
            className="rounded-[var(--radius-sm)] px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)] aria-pressed:bg-[var(--surface-3)] aria-pressed:text-[var(--foreground)]"
          >
            {chip.name} <span className="text-xs tabular-nums">{chip.count}</span>
          </button>
        ))}
      </div>

      <ul className="mt-6 grid gap-x-4 gap-y-8 lg:grid-cols-2 min-[1700px]:grid-cols-3">
        {shown.map((section) => (
          <li key={section.id} className="group relative min-w-0">
            <SectionFrame
              id={section.id}
              title={section.name}
              height={720}
              thumbnail
              className="border border-[var(--border)] bg-[var(--background)] transition-colors group-hover:border-[var(--primary)]"
            />
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <h2 className="min-w-0 font-medium break-words">
                <Link to={`/sections/${section.id}`} className="after:absolute after:inset-0">
                  {section.name}
                </Link>
              </h2>
              <span className="shrink-0 text-sm text-[var(--muted)]">{label(section.group)}</span>
            </div>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--muted)]">{section.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
