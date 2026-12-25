/**
 * File-level dependency graph behind the React delivery path.
 *
 * The source viewer only needs the files sitting next to a component. A
 * package somebody can paste into their own project needs everything the
 * component actually imports: the CSS it pulls in, the shared hook two
 * folders up, the shader helper that hook itself depends on. This walks the
 * import graph over the raw source text, so what we hand out is the same set
 * of files this repo compiles — not a guess.
 *
 * Nothing here is component-specific. If a component adds an import, the
 * package grows on the next build with no metadata to keep in sync.
 */

const rawModules = import.meta.glob(
  [
    "../components/**/*.{ts,tsx,css}",
    "../hooks/*.ts",
    "../lib/*.ts",
    "../types/*.ts",
  ],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

/** Glob keys are relative to this file; everything downstream speaks `src/…`. */
const sources: Record<string, () => Promise<string>> = Object.fromEntries(
  Object.entries(rawModules).map(([key, load]) => [key.replace(/^\.\.\//, "src/"), load]),
);

/** Files that document or demo a component rather than make it run. */
const NOT_PRODUCTION = /(\.(?:demo|card)\.tsx|\.meta\.ts|\.prompt\.md|\/index\.ts)$/;

/** Assumed present in any React project; never part of an install command. */
const AMBIENT_PACKAGES = new Set(["react", "react-dom"]);

const IMPORT_FROM = /^\s*(?:import|export)\b[^;'"]*?from\s*["']([^"']+)["']/gm;
const IMPORT_BARE = /^\s*import\s+["']([^"']+)["']/gm;
const CSS_IMPORT = /^\s*@import\s+(?:url\()?["']([^"']+)["']/gm;

export type PackageFile = {
  /** Path in this repo, e.g. `src/hooks/useInView.ts`. */
  path: string;
  /** File name on its own, for headings. */
  name: string;
  code: string;
  lang: string;
  /** The component itself, as opposed to something it depends on. */
  entry: boolean;
};

export type UnresolvedImport = {
  /** The file that asked for it. */
  from: string;
  specifier: string;
};

export type PackageGraph = {
  files: PackageFile[];
  /** Every npm package the package needs installed, `react`/`react-dom` aside. */
  packages: string[];
  /**
   * The subset imported by the component's own files. `meta.dependencies`
   * documents these; the rest arrive through shared utilities like `cn`, and
   * belong in the install command but not in the component's description.
   */
  directPackages: string[];
  /** Internal imports the graph could not find a file for. */
  unresolved: UnresolvedImport[];
  /** True when any shipped file still imports through the `@/` alias. */
  usesAlias: boolean;
};

function langOf(path: string) {
  if (path.endsWith(".css")) return "css";
  if (path.endsWith(".html")) return "html";
  if (path.endsWith(".tsx")) return "tsx";
  return "ts";
}

/** `motion/react` → `motion`, `@react-three/fiber` → `@react-three/fiber`. */
export function packageNameOf(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function normalize(path: string): string {
  const out: string[] = [];
  for (const segment of path.split("/")) {
    if (segment === "." || segment === "") continue;
    if (segment === "..") out.pop();
    else out.push(segment);
  }
  return out.join("/");
}

function importsOf(code: string, lang: string): string[] {
  const patterns = lang === "css" ? [CSS_IMPORT] : [IMPORT_FROM, IMPORT_BARE];
  const found = new Set<string>();
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    for (const match of code.matchAll(pattern)) found.add(match[1]);
  }
  return [...found];
}

/**
 * Resolves one import the way Vite does for this project: `@/` is `src/`,
 * relative paths are relative to the importing file, everything else is a
 * package. Returns `null` for packages, and a repo path — which may not
 * exist — for anything internal.
 */
function resolveInternal(specifier: string, importer: string): string | null {
  if (specifier.startsWith("@/")) return normalize(`src/${specifier.slice(2)}`);
  if (specifier.startsWith(".")) {
    const dir = importer.slice(0, importer.lastIndexOf("/"));
    return normalize(`${dir}/${specifier}`);
  }
  return null;
}

/** The extensions Vite fills in, in the order it tries them. */
function candidatesFor(path: string): string[] {
  if (/\.(tsx?|css)$/.test(path)) return [path];
  return [`${path}.ts`, `${path}.tsx`, path, `${path}/index.ts`];
}

/**
 * Walks the import graph from a component and returns every file somebody
 * needs to make it run, plus the packages they have to install.
 */
export async function collectPackage(
  dir: string,
  file: string,
): Promise<PackageGraph> {
  const entryPath = `src/components/${dir}/${file}`;
  const files: PackageFile[] = [];
  const packages = new Set<string>();
  const directPackages = new Set<string>();
  const unresolved: UnresolvedImport[] = [];
  const seen = new Set<string>();
  const queue = [entryPath];

  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);

    const load = sources[path];
    if (!load) continue;

    const lang = langOf(path);
    const code = await load();
    files.push({
      path,
      name: path.slice(path.lastIndexOf("/") + 1),
      code,
      lang,
      entry: path === entryPath,
    });

    for (const specifier of importsOf(code, lang)) {
      const internal = resolveInternal(specifier, path);
      if (!internal) {
        const name = packageNameOf(specifier);
        if (!AMBIENT_PACKAGES.has(name)) {
          packages.add(name);
          if (path.startsWith(`src/components/${dir}/`)) directPackages.add(name);
        }
        continue;
      }
      const resolved = candidatesFor(internal).find((candidate) => sources[candidate]);
      if (!resolved) {
        unresolved.push({ from: path, specifier });
        continue;
      }
      // A demo or meta file reached through an import would be a mistake in
      // the component, not something to quietly ship inside the package.
      if (NOT_PRODUCTION.test(resolved)) {
        unresolved.push({ from: path, specifier });
        continue;
      }
      queue.push(resolved);
    }
  }

  // Entry first, then dependencies in a stable order, so the same component
  // always produces byte-identical package text.
  files.sort((a, b) => {
    if (a.entry !== b.entry) return a.entry ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  return {
    files,
    packages: [...packages].sort(),
    directPackages: [...directPackages].sort(),
    unresolved,
    usesAlias: files.some((f) => f.code.includes('from "@/')),
  };
}

/** Every component path the graph knows about — used by the delivery audit. */
export const knownSourcePaths = Object.keys(sources).sort();
