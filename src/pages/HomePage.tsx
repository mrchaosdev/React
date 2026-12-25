import { Link } from "react-router-dom";
import { counts, registryById } from "@/registry/components";
import { categories } from "@/registry/categories";
import { sections } from "@/registry/sections";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { templates } from "@/registry/templates";
import { HomeHero } from "@/components/site/home/HomeHero";
import { LiveTile } from "@/components/site/home/LiveTile";
import { TemplatePreview } from "@/components/site/TemplatePreview";
import { Section } from "@/components/ui/section/Section";
import { buttonVariants } from "@/components/ui/button/Button";

// Each one does something on its own or on first touch, and none of them
// shows made-up numbers.
const SHOWCASE = [
  { id: "kanban-board", hint: "Drag a card", span: "lg:col-span-8" },
  { id: "flip-card", hint: "Hover or click", span: "lg:col-span-4" },
  { id: "dock", hint: "Run the pointer along it", span: "lg:col-span-5" },
  { id: "marquee", hint: "Hover to pause", span: "lg:col-span-7" },
  { id: "spotlight", hint: "Move over a box", span: "lg:col-span-7" },
  { id: "rotating-words", hint: "Runs on its own", span: "lg:col-span-5" },
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <Section
        title="Try them before you copy them"
        description="These are the components themselves, not recordings. Open one for its source and props."
      >
        <div className="grid gap-4 lg:grid-cols-12">
          {SHOWCASE.map(({ id, hint, span }) => {
            const entry = registryById.get(id);
            return entry ? (
              <LiveTile key={id} entry={entry} hint={hint} className={span} />
            ) : null;
          })}
        </div>
        <Link
          to="/components"
          className={buttonVariants({ variant: "outline", className: "mt-6" })}
        >
          Browse all {counts.total} components
        </Link>
      </Section>

      <Section title="Find by category">
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {categories
            .filter((category) => counts.byCategory[category.id])
            .map((category) => (
              <li key={category.id} className="border-t border-[var(--border)]">
                <Link
                  to={`/components?category=${category.id}`}
                  className="group flex h-full items-baseline gap-4 py-4"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium underline-offset-4 group-hover:underline">
                      {category.label}
                    </span>
                    <span className="mt-1 block text-sm text-[var(--muted)]">
                      {category.description}
                    </span>
                  </span>
                  <span className="font-display text-2xl font-semibold text-[var(--muted)] tabular-nums transition-colors group-hover:text-[var(--primary-text)]">
                    {counts.byCategory[category.id]}
                  </span>
                </Link>
              </li>
            ))}
        </ul>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Whole sections, one file each
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              Heroes, pricing, FAQs and footers built from the components above.
            </p>
            <Link to="/sections" className={buttonVariants({ variant: "outline", className: "mt-6" })}>
              Preview all sections
            </Link>
          </div>
          <ul className="grid content-start gap-x-8 sm:grid-cols-2">
            {sections.map((section) => (
              <li key={section.id} className="border-t border-[var(--border)]">
                <Link
                  to={`/sections/${section.id}`}
                  className="flex items-baseline justify-between gap-3 py-3 text-sm underline-offset-4 hover:underline"
                >
                  <span className="font-medium">{section.name}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {SECTION_GROUP_LABELS[section.group] ?? section.group}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section
        title="Or start from a whole page"
        description="Complete pages built with the components above, each with its own layout."
      >
        <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {templates.slice(0, 6).map((template) => (
            <li key={template.id} className="min-w-0">
              <Link to={`/templates/${template.id}`} className="group block">
                <TemplatePreview
                  template={template}
                  className="aspect-[16/10] rounded-[var(--radius-lg)] border border-[var(--border)] transition-colors group-hover:border-[var(--primary)]"
                />
                <h3 className="mt-3 font-semibold underline-offset-4 group-hover:underline">
                  {template.name}
                </h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                  {template.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
