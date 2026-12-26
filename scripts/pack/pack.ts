/**
 * Works out everything a component, section or template needs to run somewhere else: source files,
 * npm packages, pictures and models. Read from the files on disk, so there is no list to keep up to date.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { posix } from "node:path";
import { transformWithEsbuild } from "vite";
import { makePortable, type CssTree } from "../../src/lib/portable";

export type Kind = "components" | "sections" | "templates";
export type Entry = {
  kind: Kind;
  id: string;
  name: string;
  description: string;
  /** Production file, e.g. `src/components/effects/tilt/Tilt.tsx`. */
  file: string;
  /** What a preview project should render. */
  show: string;
};
export type ProjectManifest = {
  kind: Kind;
  id: string;
  name: string;
  show: string;
  files: { path: string; code: string }[];
  packages: Record<string, string>;
  /** Paths under `public/`. */
  assets: string[];
};

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = `${dir}/${name}`;
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

/** Meta files only have type imports, so they can be evaluated on their own. */
async function evaluate(path: string): Promise<Record<string, unknown>> {
  const { code } = await transformWithEsbuild(read(path), path, { sourcemap: false });
  return import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
}

export async function listEntries(): Promise<Entry[]> {
  const entries: Entry[] = [];
  for (const kind of ["components", "sections"] as const) {
    for (const path of walk(`src/${kind}`).filter((file) => file.endsWith(".meta.ts"))) {
      const meta = Object.values(await evaluate(path)).find((value) => typeof value === "object" && value && "id" in value) as Entry;
      const file = path.replace(".meta.ts", ".tsx");
      const demo = path.replace(".meta.ts", ".demo.tsx");
      entries.push({ kind, id: meta.id, name: meta.name, description: meta.description, file, show: existsSync(demo) ? demo : file });
    }
  }
  const { templates } = (await evaluate("src/registry/templates.ts")) as { templates: (Entry & { load: () => unknown })[] };
  for (const { id, name, description, load } of templates) {
    const target = /import\(\s*["']@\/([^"']+)["']/.exec(load.toString())?.[1];
    if (!target) throw new Error(`template ${id}: could not read its import`);
    entries.push({ kind: "templates", id, name, description, file: `src/${target}.tsx`, show: `src/${target}.tsx` });
  }
  return entries;
}

const IMPORTS = [/(?:^|\n)\s*(?:import|export)\b[^;'"]*?from\s*["']([^"']+)["']/g, /(?:^|\n)\s*import\s+["']([^"']+)["']/g, /\bimport\(\s*["']([^"']+)["']\s*\)/g];

/** The floating "back to Chaos UI" pill is this site's, not the template's. */
const REPLACED: Record<string, string> = {
  "src/components/site/TemplateChrome.tsx":
    "/** On chaos-ui this is the link back to the gallery. Your own site does not need it. */\nexport function TemplateChrome(_props: { name: string }) {\n  return null;\n}\n",
};

export function collect(entry: string) {
  const files = new Map<string, string>();
  const packages = new Set<string>();
  const queue = [entry];
  // A template with a server half keeps it next to the page; no page imports it.
  const server = `${posix.dirname(entry)}/server.ts`;
  if (existsSync(server)) queue.push(server);
  while (queue.length) {
    const path = queue.shift()!;
    if (files.has(path)) continue;
    const code = REPLACED[path] ?? read(path);
    files.set(path, code);
    const specifiers = path.endsWith(".css") ? [] : IMPORTS.flatMap((pattern) => [...code.matchAll(pattern)].map((match) => match[1]));
    for (const specifier of specifiers) {
      const clean = specifier.replace(/\?.*$/, "");
      const local = clean.startsWith("@/") ? `src/${clean.slice(2)}` : clean.startsWith(".") ? posix.join(posix.dirname(path), clean) : null;
      if (!local) {
        // Part of Node, and in every project we make
        if (clean.startsWith("node:") || clean === "vite") continue;
        packages.add(clean.startsWith("@") ? clean.split("/").slice(0, 2).join("/") : clean.split("/")[0]);
        continue;
      }
      const found = [local, `${local}.ts`, `${local}.tsx`, `${local}/index.ts`].find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
      if (!found) throw new Error(`${path}: cannot find ${specifier}`);
      queue.push(found);
    }
  }
  return { files, packages: [...packages].sort() };
}

let publicFiles: string[] | undefined;

/**
 * Finds pictures and models from the paths in the code. A path cut short by `${name}` stands for a
 * folder; if the names in the code point at files in that folder only those are taken, otherwise all.
 * Numbered files are frames of a sequence: their names are counted, never spelled out, so they always come along.
 */
export function assetsOf(codes: Iterable<string>): string[] {
  publicFiles ??= ["images", "models", "points"].flatMap((dir) => walk(`public/${dir}`)).map((path) => path.slice("public/".length));
  const code = [...codes].join("\n");
  const words = new Set([...code.matchAll(/["'`]([\w./-]+)["'`]/g)].map((match) => match[1]));
  const found = new Set<string>();
  for (const [, path] of code.matchAll(/["'`/}]((?:images|models|points)\/[\w./-]*)/g)) {
    if (publicFiles.includes(path)) {
      found.add(path);
      continue;
    }
    const inside = publicFiles.filter((file) => file.startsWith(path) && !file.endsWith(".md"));
    const named = inside.filter((file) => {
      const rest = file.slice(path.length);
      return words.has(rest) || words.has(rest.replace(/\.\w+$/, "")) || /^\d+\.\w+$/.test(rest);
    });
    for (const file of named.length ? named : inside) found.add(file);
  }
  return [...found].sort();
}

const manifest = () => {
  const { dependencies, devDependencies } = JSON.parse(read("package.json")) as Record<string, Record<string, string>>;
  return { ...devDependencies, ...dependencies };
};

/** The files as they are here, for a project that brings this site's stylesheets with it. */
export function projectManifest(entry: Entry): ProjectManifest {
  const { files, packages } = collect(entry.show);
  if (!files.has(entry.file)) for (const [path, code] of collect(entry.file).files) files.set(path, code);
  const versions = manifest();
  return {
    kind: entry.kind,
    id: entry.id,
    name: entry.name,
    show: entry.show,
    files: [...files].map(([path, code]) => ({ path, code })),
    packages: Object.fromEntries(packages.map((name) => [name, versions[name]])),
    assets: assetsOf(files.values()),
  };
}

const typeOf = (path: string) =>
  path.startsWith("src/hooks/") ? "registry:hook" : path.startsWith("src/lib/") ? "registry:lib" : path.startsWith("src/components/") ? "registry:component" : "registry:file";

/** One item for `npx shadcn add <url>`. */
export function registryItem(entry: Entry) {
  const { files, packages } = collect(entry.file);
  const paths = [...files.keys()];
  const { codes, css } = makePortable([...files.values()], {
    tokens: read("src/styles/tokens.css"),
    animations: read("src/styles/animations.css"),
    utilities: read("src/styles/utilities.css"),
  });
  const versions = manifest();
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: entry.id,
    type: entry.kind === "sections" ? "registry:block" : "registry:component",
    title: entry.name,
    description: entry.description,
    dependencies: packages.filter((name) => name !== "react" && name !== "react-dom").map((name) => `${name}@${versions[name]}`),
    files: paths.map((path, index) => ({
      path,
      type: typeOf(path),
      target: path.replace(/^src\//, ""),
      // the CLI removes this line again in projects without server components
      content: path.endsWith(".tsx") || path.startsWith("src/hooks/") ? `"use client";\n\n${codes[index]}` : codes[index],
    })),
    ...(Object.keys(css).length ? { css: css as CssTree } : {}),
  };
}
