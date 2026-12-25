import { registry } from "@/registry/components";
import {
  categories,
  categoryById,
  categoryBySlug,
  engines,
  performanceLevels,
} from "@/registry/categories";
import type { Engine, PerformanceLevel } from "@/types/component";
import type { RegistryEntry } from "@/types/registry";

export const SORTS = [
  ["category", "By category"],
  ["name", "Name A–Z"],
  ["cost", "Lightest first"],
] as const;

export type Sort = (typeof SORTS)[number][0];
export type FilterKey = "q" | "category" | "engine" | "cost" | "sort";

export const usedEngines = engines.filter((engine) =>
  registry.some((entry) => entry.meta.engine === engine),
);
export const usedLevels = performanceLevels.filter((level) =>
  registry.some((entry) => entry.meta.performance === level),
);

/** URL to filter state. Unknown values are ignored rather than matching nothing. */
export function readFilters(params: URLSearchParams) {
  const rawCategory = params.get("category") ?? "";
  return {
    q: params.get("q") ?? "",
    category:
      categoryById.get(rawCategory as never) ?? categoryBySlug.get(rawCategory),
    engine: usedEngines.find((item) => item === params.get("engine")),
    cost: usedLevels.find((item) => item === params.get("cost")),
    sort: SORTS.find(([key]) => key === params.get("sort"))?.[0] ?? "category",
  };
}

export function filterEntries(
  entries: RegistryEntry[],
  filters: {
    q: string;
    category: { id: string } | undefined;
    engine: Engine | undefined;
    cost: PerformanceLevel | undefined;
  },
) {
  const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter(({ meta }) => {
    if (filters.category && meta.category !== filters.category.id) return false;
    if (filters.engine && meta.engine !== filters.engine) return false;
    if (filters.cost && meta.performance !== filters.cost) return false;
    const text = `${meta.name} ${meta.description} ${meta.tags.join(" ")}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function groupEntries(entries: RegistryEntry[], sort: Sort) {
  if (sort === "category") {
    // Primitives are plain building blocks: last, so the first screen shows
    // what the library actually does.
    return [...categories]
      .sort((a, b) => Number(a.id === "primitive") - Number(b.id === "primitive"))
      .map((category) => ({
        id: category.id as string,
        label: category.label,
        entries: entries.filter((entry) => entry.meta.category === category.id),
      }))
      .filter((group) => group.entries.length > 0);
  }
  const sorted =
    sort === "cost"
      ? [...entries].sort(
          (a, b) =>
            performanceLevels.indexOf(a.meta.performance) -
            performanceLevels.indexOf(b.meta.performance),
        )
      : entries;
  return [{ id: sort, label: "Results", entries: sorted }];
}
