import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Box,
  Boxes,
  Component,
  CreditCard,
  Film,
  FlaskConical,
  Image,
  Layers,
  LoaderCircle,
  MousePointer2,
  MousePointerClick,
  ScrollText,
  Sparkles,
  SquareMenu,
  Type,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/config/site";
import { counts, registryById } from "@/registry/components";
import { categories } from "@/registry/categories";
import type { ComponentCategory } from "@/types/component";
import { templates } from "@/registry/templates";
import { HeroAurora } from "@/sections/hero/HeroAurora";
import { ComponentCard } from "@/components/site/ComponentCard";
import { Container } from "@/components/ui/container/Container";
import { Section } from "@/components/ui/section/Section";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { ScrollVelocity } from "@/components/scroll/scroll-velocity/ScrollVelocity";
import { Spotlight } from "@/components/effects/spotlight/Spotlight";
import { buttonVariants } from "@/components/ui/button/Button";

// Curated, not `featured.slice(0, 6)` — that was picking alphabetically
// and landing hover-only effects (Card 3D, Tilt) on the homepage, which
// show almost nothing in a static thumbnail. These six all animate or read
// on their own, no pointer required, and span backgrounds/effects/3d/data.
const HOMEPAGE_PICKS = [
  "aurora",
  "border-beam",
  "marquee",
  "meteors",
  "globe",
  "kanban-board",
];

const PILLARS = [
  {
    icon: Layers,
    title: "Effects",
    body: "Glow, spotlight, tilt, magnetic, beam — wrappers you compose onto anything.",
  },
  {
    icon: Boxes,
    title: "Sections",
    body: "Hero, bento, stats, pricing, FAQ, footer. Assembled from the same effects.",
  },
  {
    icon: Wand2,
    title: "Templates",
    body: "Whole pages that prove the pieces fit together, not screenshots.",
  },
];

const CATEGORY_ICONS: Record<ComponentCategory, LucideIcon> = {
  primitive: Component,
  text: Type,
  effects: Sparkles,
  background: Image,
  cursor: MousePointer2,
  scroll: ScrollText,
  card: CreditCard,
  button: MousePointerClick,
  navigation: SquareMenu,
  media: Film,
  loader: LoaderCircle,
  data: BarChart3,
  "3d": Box,
  experimental: FlaskConical,
};

export default function HomePage() {
  const picks = HOMEPAGE_PICKS.map((id) => registryById.get(id)).filter(
    (entry) => entry !== undefined,
  );

  return (
    <>
      <HeroAurora />

      <div className="border-y border-[var(--border)] py-8">
        <ScrollVelocity baseSpeed={30}>
          {["CHAOS UI", "·", "EFFECTS", "·", "MOTION", "·", "SECTIONS", "·", "TEMPLATES", "·"].map(
            (word, i) => (
              <span
                key={i}
                className="text-3xl font-bold tracking-tight text-[color-mix(in_oklab,var(--foreground)_28%,transparent)] sm:text-5xl"
              >
                {word}
              </span>
            ),
          )}
        </ScrollVelocity>
      </div>

       <Section
         eyebrow="Featured"
         title="Start with these"
         description={`${counts.total} components in the registry, ${counts.stable} marked stable.`}
         align="center"
       >
         <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((entry) => (
            <ComponentCard key={entry.meta.id} entry={entry} />
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link
            to="/components"
            className={buttonVariants({ variant: "outline" })}
          >
            Browse all components
            <ArrowRight />
          </Link>
        </div>
      </Section>

       <Section eyebrow="Structure" title="Three layers, one direction" align="center">
         <div className="grid gap-5 sm:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.08}>
              <Spotlight className="h-full">
                <div className="p-6">
                  <pillar.icon className="size-5 text-[var(--primary)]" />
                  <h3 className="mt-4 text-base font-semibold">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {pillar.body}
                  </p>
                </div>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section eyebrow="Categories" title="Everything, sorted">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories
            .filter((category) => counts.byCategory[category.id])
            .map((category, index) => {
              const Icon = CATEGORY_ICONS[category.id];
              return (
                <Reveal key={category.id} delay={index * 0.04}>
                   <Link
                     to={`/components?category=${category.id}`}
                     className="group flex h-full flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--surface)_90%,transparent),color-mix(in_oklab,var(--surface-2)_70%,transparent))] p-5 shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_7%,transparent)_inset] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)] hover:shadow-[0_22px_58px_-34px_var(--primary)]"
                   >
                    <div className="flex items-center justify-between">
                      <span className="grid size-9 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-2)] text-[var(--primary)] transition-colors duration-300 group-hover:bg-[var(--primary)] group-hover:text-white">
                        <Icon className="size-4" />
                      </span>
                      <span className="font-mono text-xs text-[var(--muted)] transition-colors group-hover:text-[var(--primary)]">
                        {counts.byCategory[category.id]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{category.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                        {category.description}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
        </div>
      </Section>

       <Section
         eyebrow="Templates"
         title="Pages, not screenshots"
         description="Each template is composed entirely from the sections in this library."
         align="center"
       >
        <div className="grid gap-4 sm:grid-cols-2">
          {templates.map((template, index) => (
            <Reveal key={template.id} delay={index * 0.08}>
              <Link
                to={`/templates/${template.id}`}
                 className="group block overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)] bg-[linear-gradient(180deg,var(--surface),color-mix(in_oklab,var(--surface-2)_82%,transparent))] shadow-[0_1px_0_color-mix(in_oklab,var(--foreground)_7%,transparent)_inset] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[var(--border-strong)] hover:shadow-[0_24px_70px_-34px_var(--primary)]"
              >
                <div
                  className="h-36 w-full opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: template.accent }}
                />
                <div className="p-6">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    {template.name}
                    <Sparkles className="size-3.5 text-[var(--primary)]" />
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {template.description}
                  </p>
                  <p className="mt-4 font-mono text-[11px] text-[var(--muted)]">
                    {template.sections.length} sections
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <Container>
        <div className="mb-20 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] px-6 py-10 text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-[var(--muted)] uppercase">
            {site.name} {site.version}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-[var(--muted)]">
            30 good components beat 300 copied ones. This is the set worth
            reusing in every project.
          </p>
        </div>
      </Container>
    </>
  );
}
