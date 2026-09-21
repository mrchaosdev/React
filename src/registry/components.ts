import type { ComponentType } from "react";
import type { ComponentMeta } from "@/types/component";
import type { RegistryEntry } from "@/types/registry";

/**
 * The registry builds itself from the filesystem.
 *
 * Drop a folder under src/components with `X.tsx`, `X.demo.tsx` and
 * `X.meta.ts` and it shows up in the gallery, the search, the routes and the
 * source viewer. Nothing to register by hand, nothing to keep in sync.
 */
const metaModules = import.meta.glob("../components/**/*.meta.ts", {
  eager: true,
}) as Record<string, Record<string, unknown>>;

const demoModules = import.meta.glob("../components/**/*.demo.tsx") as Record<
  string,
  () => Promise<{ default: ComponentType }>
>;

const sourceModules = import.meta.glob([
  "../components/**/*.{tsx,ts,css}",
  "../components/**/*.html",
  "../components/**/*.prompt.md",
  "../hooks/useBackgroundShader.ts",
], {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

function isMeta(value: unknown): value is ComponentMeta {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "category" in value
  );
}

function langOf(file: string) {
  if (file.endsWith(".css")) return "css";
  if (file.endsWith(".html")) return "html";
  if (file.endsWith(".prompt.md")) return "markdown";
  if (file.endsWith(".tsx")) return "tsx";
  return "ts";
}

function buildRegistry(): RegistryEntry[] {
  const entries: RegistryEntry[] = [];

  for (const [path, mod] of Object.entries(metaModules)) {
    const meta = Object.values(mod).find(isMeta);
    if (!meta) continue;

    const dir = path.slice("../components/".length, path.lastIndexOf("/"));
    const base = path.slice(path.lastIndexOf("/") + 1, -".meta.ts".length);
    const file = `${base}.tsx`;

    const demoPath = `../components/${dir}/${base}.demo.tsx`;
    const loadDemo = demoModules[demoPath];

    const sourcePaths = Object.keys(sourceModules)
      .filter((p) => p.startsWith(`../components/${dir}/`))
      .filter(
        (p) =>
          !p.endsWith(".demo.tsx") &&
          !p.endsWith("/index.ts"),
      )
      .sort((a, b) => {
        // production component first, everything else after
        if (a.endsWith(`/${file}`)) return -1;
        if (b.endsWith(`/${file}`)) return 1;
        return a.localeCompare(b);
      });

    if (
      meta.category === "background" &&
      meta.dependencies.includes("ogl") &&
      sourceModules["../hooks/useBackgroundShader.ts"]
    ) {
      sourcePaths.push("../hooks/useBackgroundShader.ts");
    }

    entries.push({
      meta,
      dir,
      file,
      loadDemo: async () => {
        if (!loadDemo) return () => null;
        const module = await loadDemo();
        return module.default;
      },
      loadSource: async () =>
        Promise.all(
          sourcePaths.map(async (p) => ({
            file: p.slice(p.lastIndexOf("/") + 1),
            code: await sourceModules[p](),
            lang: langOf(p),
          })),
        ),
    });
  }

  return entries.sort((a, b) => a.meta.name.localeCompare(b.meta.name));
}

export const registry = buildRegistry();

export const registryById = new Map(registry.map((e) => [e.meta.id, e]));

export function getComponent(id: string) {
  return registryById.get(id);
}

export function componentsByCategory(category: string) {
  return registry.filter((entry) => entry.meta.category === category);
}

export const featured = registry.filter((entry) => entry.meta.featured);

export const allTags = [
  ...new Set(registry.flatMap((entry) => entry.meta.tags)),
].sort();

export const counts = {
  total: registry.length,
  stable: registry.filter((e) => e.meta.status === "stable").length,
  experimental: registry.filter((e) => e.meta.status === "experimental").length,
  byCategory: registry.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.meta.category] = (acc[entry.meta.category] ?? 0) + 1;
    return acc;
  }, {}),
};
