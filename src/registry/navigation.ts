import { registry } from "./components";
import { sections } from "./sections";
import { categories } from "./categories";
import { playgrounds } from "./playground";
import type { Status } from "@/types/component";

export type NavItem = {
  id: string;
  label: string;
  to: string;
  status?: Status;
  /** Words the sidebar filter looks through, besides the label. */
  search: string;
};

export type NavGroup = {
  id: string;
  label: string;
  to?: string;
  items: NavItem[];
};

export type NavKind = "components" | "sections" | "playground";

export const SECTION_GROUP_LABELS: Record<string, string> = {
  navbar: "Navigation",
  hero: "Hero",
  logos: "Social proof",
  features: "Features",
  stats: "Stats",
  testimonials: "Testimonials",
  pricing: "Pricing",
  faq: "FAQ",
  cta: "Conversion",
  footer: "Footer",
};

const PLAYGROUND_GROUP_LABELS: Record<string, string> = {
  background: "Backgrounds",
  text: "Text",
  effects: "Effects",
  button: "Buttons",
  loader: "Loaders",
};

const PLAYGROUND_GROUP_ORDER = ["background", "effects", "text", "button", "loader"];

/** Sidebar tree for /components — one group per category, blueprint order. */
export function componentNav(): NavGroup[] {
  return categories
    .map((category) => ({
      id: category.id,
      label: category.label,
      to: `/components?category=${category.id}`,
      items: registry
        .filter((entry) => entry.meta.category === category.id)
        .map((entry) => ({
          id: entry.meta.id,
          label: entry.meta.name,
          to: `/components/${entry.meta.id}`,
          status: entry.meta.status,
          search: `${entry.meta.name} ${entry.meta.tags.join(" ")} ${entry.meta.engine} ${category.label}`,
        })),
    }))
    .filter((group) => group.items.length > 0);
}

/** Sidebar tree for /sections — one group per section family. */
export function sectionNav(): NavGroup[] {
  const groups = new Map<string, NavGroup>();

  for (const section of sections) {
    const id = section.group;
    if (!groups.has(id)) {
      groups.set(id, {
        id,
        label: SECTION_GROUP_LABELS[id] ?? id,
        items: [],
      });
    }
    groups.get(id)!.items.push({
      id: section.id,
      label: section.name,
      to: `/sections/${section.id}`,
      search: `${section.name} ${section.tags.join(" ")} ${section.group}`,
    });
  }

  return [...groups.values()];
}

/** Sidebar tree for /playground — one group per effect family. */
export function playgroundNav(): NavGroup[] {
  const groups = new Map<string, NavGroup>();

  for (const config of playgrounds) {
    if (!groups.has(config.category)) {
      groups.set(config.category, {
        id: config.category,
        label: PLAYGROUND_GROUP_LABELS[config.category] ?? config.category,
        items: [],
      });
    }
    groups.get(config.category)!.items.push({
      id: config.id,
      label: config.name,
      to: `/playground/${config.id}`,
      search: `${config.name} ${config.tag}`,
    });
  }

  return PLAYGROUND_GROUP_ORDER.map((id) => groups.get(id)).filter(
    (group): group is NavGroup => Boolean(group),
  );
}

export function navFor(kind: NavKind): NavGroup[] {
  if (kind === "components") return componentNav();
  if (kind === "sections") return sectionNav();
  return playgroundNav();
}

export const navMeta: Record<
  NavKind,
  { title: string; overview: string | null; placeholder: string }
> = {
  components: {
    title: "Components",
    overview: "/components",
    placeholder: "Filter components…",
  },
  sections: {
    title: "Sections",
    overview: "/sections",
    placeholder: "Filter sections…",
  },
  playground: {
    title: "Playground",
    // every preset is content — there is no separate overview page to link to
    overview: null,
    placeholder: "Filter presets…",
  },
};
