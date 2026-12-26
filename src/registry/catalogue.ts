import { registry, registryById } from "./components";
import { sections } from "./sections";
import { templates } from "./templates";
import { playgrounds } from "./playground";
import { categoryById } from "./categories";
import { SECTION_GROUP_LABELS } from "./navigation";
import { createSearch } from "@/lib/search";

export type CatalogueKind = "components" | "sections" | "templates" | "playground";
export type CatalogueItem = {
  /** `components/tilt`: unique, and also the address of its page. */
  key: string;
  kind: CatalogueKind;
  id: string;
  name: string;
  hint: string;
  description: string;
  tags: string[];
};

/** Everything a visitor can open, in one list. */
export const catalogue: CatalogueItem[] = [
  ...registry.map(({ meta }) => ({
    kind: "components" as const,
    id: meta.id,
    name: meta.name,
    hint: categoryById.get(meta.category)?.label ?? meta.category,
    description: meta.description,
    tags: [...meta.tags, meta.engine],
  })),
  ...sections.map((section) => ({
    kind: "sections" as const,
    id: section.id,
    name: section.name,
    hint: SECTION_GROUP_LABELS[section.group] ?? section.group,
    description: section.description,
    tags: [...section.tags, section.group],
  })),
  ...templates.map((template) => ({
    kind: "templates" as const,
    id: template.id,
    name: template.name,
    hint: "Whole page",
    description: template.description,
    tags: template.sections,
  })),
  ...playgrounds.map((config) => ({
    kind: "playground" as const,
    id: config.id,
    name: config.name,
    hint: "Playground",
    description: `Change ${config.name} with sliders and copy the result.`,
    tags: registryById.get(config.id)?.meta.tags ?? [config.category],
  })),
].map((item) => ({ ...item, key: `${item.kind}/${item.id}` }));

export const catalogueByKey = new Map(catalogue.map((item) => [item.key, item]));

export const search = createSearch(catalogue, (item) => ({
  name: item.name,
  labels: [item.hint, item.kind],
  tags: item.tags,
  text: item.description,
}));

/** Where `npx shadcn add` finds an item. Templates bring pictures, so they are a download instead. */
export function installUrl(item: Pick<CatalogueItem, "kind" | "id">, origin: string) {
  return `${origin}${import.meta.env.BASE_URL}r/${item.kind === "sections" ? "sections/" : ""}${item.id}.json`;
}
