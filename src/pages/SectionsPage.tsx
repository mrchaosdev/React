import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { sectionGroups, sections } from "@/registry/sections";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { SearchField } from "@/components/site/SearchField";
import { SaveButton } from "@/components/site/SaveButton";
import { createSearch } from "@/lib/search";
import { SectionFrame } from "@/components/site/sections/SectionFrame";

const label = (group: string) => SECTION_GROUP_LABELS[group] ?? group;

const search = createSearch(sections, (section) => ({ name: section.name, labels: [label(section.group), section.group], tags: section.tags, text: section.description }));

export default function SectionsPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("family") ?? "";
  const family = sectionGroups.includes(requested) ? requested : "";
  const [query, setQuery] = useState("");
  const { hits, close } = search(query);
  const shown = family ? hits.filter((section) => section.group === family) : hits;

  const chips = [
    { id: "", name: "All", count: hits.length },
    ...sectionGroups.map((group) => ({
      id: group,
      name: label(group),
      count: hits.filter((section) => section.group === group).length,
    })),
  ];

  return (
    <div className="py-6 sm:py-8">
      <header>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">Sections</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-[var(--muted)]">
          {sections.length} page blocks, each with its own type, colours and idea. Each preview is the running
          code at a 1280px screen. Open one to resize it and take the source.
        </p>
      </header>
      <SearchField label="Search sections" value={query} onChange={setQuery} className="mt-6 max-w-xl" />

      <div
        role="group"
        aria-label="Filter by family"
        className="mt-3 flex flex-wrap gap-x-1 gap-y-2 border-b border-[var(--border)] pb-4"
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

      {close && shown.length ? <p className="mt-6 text-sm text-[var(--muted)]">Nothing has all of those words. These come closest.</p> : null}
      {shown.length ? null : <p className="mt-10 text-[var(--muted)]">No section like that{family ? " in this family" : ""}. Try “pricing”, “email” or “chat”.</p>}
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
            <div className="mt-2 flex items-center justify-between gap-3">
              <h2 className="min-w-0 font-medium break-words">
                <Link to={`/sections/${section.id}`} className="after:absolute after:inset-0">
                  {section.name}
                </Link>
              </h2>
              <span className="flex shrink-0 items-center gap-1 text-sm text-[var(--muted)]">
                {label(section.group)}
                <SaveButton quiet id={`sections/${section.id}`} name={section.name} className="relative z-10 bg-transparent" />
              </span>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--muted)]">{section.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
