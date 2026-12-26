import { Link } from "react-router-dom";
import { counts, registryById } from "@/registry/components";
import { categories } from "@/registry/categories";
import { sections } from "@/registry/sections";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { templates } from "@/registry/templates";
import { HomeHero } from "@/components/site/home/HomeHero";
import { cn } from "@/lib/cn";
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
  { id: "swipe-deck", hint: "Throw a card left or right", span: "lg:col-span-5" },
  { id: "tag-input", hint: "Type olives and press Enter", span: "lg:col-span-7" },
];

/** Things people ask for in their own words. The search understands them. */
const ASKS = ["hover button", "text effect", "loading", "file upload", "starry background", "drag", "3d card", "password", "carousel"];

/** One big, two medium, two wide: the newest page leads. */
const PAGES = [
  { span: "lg:col-span-12", shape: "aspect-[16/10] lg:aspect-[21/9]" },
  { span: "lg:col-span-7", shape: "aspect-[16/10]" },
  { span: "lg:col-span-5", shape: "aspect-[16/10]" },
  { span: "lg:col-span-5", shape: "aspect-[16/10]" },
  { span: "lg:col-span-7", shape: "aspect-[16/10]" },
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <Section
        title="Start from a whole page"
        description="Each one has its own type, colour and layout, and something in it that works."
      >
        <ul className="grid gap-x-5 gap-y-10 lg:grid-cols-12">
          {templates.slice(0, PAGES.length).map((template, index) => (
            <li key={template.id} className={cn("min-w-0", PAGES[index].span)}>
              <Link to={`/templates/${template.id}`} className="group block">
                <TemplatePreview template={template} className={cn("rounded-[var(--radius-md)]", PAGES[index].shape)} />
                <h3 className="mt-3 text-lg font-semibold underline-offset-4 group-hover:underline">{template.name}</h3>
                <p className="mt-0.5 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">{template.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/templates" className={buttonVariants({ variant: "outline", className: "mt-8" })}>
          See all {templates.length} pages
        </Link>
      </Section>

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

      <Section title="Find what you need" description="Say it your way, in English or Vietnamese. Press / on any page to search everything.">
        <ul className="mb-8 flex flex-wrap gap-2">
          {ASKS.map((ask) => (
            <li key={ask}>
              <Link to={`/components?q=${encodeURIComponent(ask)}`} className={buttonVariants({ variant: "secondary" })}>
                {ask}
              </Link>
            </li>
          ))}
        </ul>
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

    </>
  );
}
