import type { ComponentType } from "react";
import type { ComponentMeta } from "@/types/component";
import type { RegistryEntry, SourceFile } from "@/types/registry";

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

/** Optional gallery thumbnails; `X.demo.tsx` is used when there is none. */
const cardModules = import.meta.glob("../components/**/*.card.tsx") as Record<
  string,
  () => Promise<{ default: ComponentType }>
>;

const sourceModules = import.meta.glob(
  [
    "../components/**/*.{tsx,ts,css,html}",
    "../components/**/*.prompt.md",
    "!../components/**/*.{demo,card}.tsx",
    "../{lib,hooks,types}/*.{ts,tsx}",
  ],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

/** Every module specifier a source file imports or re-exports. */
function importSpecifiers(code: string): string[] {
  const statement =
    /^\s*(?:(?:import|export)\s[^'";]*?from\s*|import\s*)["']([^"']+)["']/gm;
  return [...code.matchAll(statement)].map((match) => match[1]);
}

/** `@/lib/cn` or `./x.css`, seen from `from`, to a key of `sourceModules`. */
function resolveLocal(specifier: string, from: string) {
  let target: string;
  if (specifier.startsWith("@/")) target = `../${specifier.slice(2)}`;
  else if (specifier.startsWith(".")) {
    const url = new URL(specifier, `file:///root/pages/${from}`);
    target = url.pathname.startsWith("/root/")
      ? `../${url.pathname.slice("/root/".length)}`
      : "";
  } else return undefined;

  return ["", ".ts", ".tsx", "/index.ts"]
    .map((suffix) => target + suffix)
    .find((candidate) => candidate in sourceModules);
}

/**
 * The component's own files first, then everything local they import, so
 * "copy the source" never leaves a `@/lib/cn` behind.
 */
async function loadFiles(own: string[], dir: string): Promise<SourceFile[]> {
  const queue = [...own];
  const files: SourceFile[] = [];

  for (let i = 0; i < queue.length; i += 1) {
    const path = queue[i];
    const code = await sourceModules[path]();
    const required = !path.startsWith(`../components/${dir}/`);
    files.push({
      file: required ? path.slice(3) : path.slice(path.lastIndexOf("/") + 1),
      code,
      lang: langOf(path),
      required,
    });
    if (!/\.(tsx?|css)$/.test(path)) continue;
    for (const specifier of importSpecifiers(code)) {
      const next = resolveLocal(specifier, path);
      if (next && !queue.includes(next)) queue.push(next);
    }
  }

  return files;
}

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

    const loadCard = cardModules[`../components/${dir}/${base}.card.tsx`];

    const sourcePaths = Object.keys(sourceModules)
      .filter((p) => p.startsWith(`../components/${dir}/`))
      .filter((p) => !p.endsWith("/index.ts") && !p.endsWith(".meta.ts"))
      .sort((a, b) => {
        // production component first, everything else after
        if (a.endsWith(`/${file}`)) return -1;
        if (b.endsWith(`/${file}`)) return 1;
        return a.localeCompare(b);
      });

    entries.push({
      meta,
      dir,
      file,
      loadDemo: async () => {
        if (!loadDemo) return () => null;
        const module = await loadDemo();
        return module.default;
      },
      loadCard: loadCard && (async () => (await loadCard()).default),
      loadSource: () => loadFiles(sourcePaths, dir),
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
