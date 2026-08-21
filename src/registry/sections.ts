import type { ComponentType } from "react";
import type { SectionEntry } from "@/types/registry";

export type SectionMeta = {
  id: string;
  name: string;
  description: string;
  group: string;
  tags: string[];
  uses?: string[];
};

/** Same filesystem-driven idea as the component registry. */
const metaModules = import.meta.glob("../sections/**/*.meta.ts", {
  eager: true,
}) as Record<string, Record<string, unknown>>;

const demoModules = import.meta.glob("../sections/**/*.tsx") as Record<
  string,
  () => Promise<{ default: ComponentType }>
>;

const sourceModules = import.meta.glob("../sections/**/*.tsx", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

function isSectionMeta(value: unknown): value is SectionMeta {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "group" in value
  );
}

const ORDER = [
  "navbar",
  "hero",
  "logos",
  "features",
  "stats",
  "testimonials",
  "pricing",
  "faq",
  "cta",
  "footer",
];

function build(): (SectionEntry & { meta: SectionMeta })[] {
  const entries: (SectionEntry & { meta: SectionMeta })[] = [];

  for (const [path, mod] of Object.entries(metaModules)) {
    const meta = Object.values(mod).find(isSectionMeta);
    if (!meta) continue;

    const dir = path.slice("../sections/".length, path.lastIndexOf("/"));
    const base = path.slice(path.lastIndexOf("/") + 1, -".meta.ts".length);
    const filePath = `../sections/${dir}/${base}.tsx`;

    entries.push({
      id: meta.id,
      name: meta.name,
      description: meta.description,
      group: meta.group,
      tags: meta.tags,
      dir,
      meta,
      loadDemo: async () => {
        const loader = demoModules[filePath];
        if (!loader) return () => null;
        return (await loader()).default;
      },
      loadSource: async () => [
        {
          file: `${base}.tsx`,
          code: await sourceModules[filePath](),
          lang: "tsx",
        },
      ],
    });
  }

  return entries.sort(
    (a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group),
  );
}

export const sections = build();

export const sectionGroups = [
  ...new Set(sections.map((section) => section.group)),
];

export function getSection(id: string) {
  return sections.find((section) => section.id === id);
}
