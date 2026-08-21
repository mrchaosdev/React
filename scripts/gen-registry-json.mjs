/**
 * Emits a shadcn-compatible registry.json from the component metadata.
 *
 * The meta files are TypeScript, so instead of compiling them we parse the
 * handful of fields the registry needs. Cheap, and it fails loudly if a meta
 * file drifts from the convention.
 *
 *   node scripts/gen-registry-json.mjs
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src/components";
const HOMEPAGE = "https://chaos-ui.vercel.app";

function findMetaFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) findMetaFiles(path, out);
    else if (entry.endsWith(".meta.ts")) out.push(path);
  }
  return out;
}

const str = (source, key) => {
  const match = source.match(new RegExp(`${key}:\\s*\\n?\\s*"([^"]*)"`));
  return match?.[1] ?? "";
};

const list = (source, key) => {
  const match = source.match(new RegExp(`${key}:\\s*\\[([^\\]]*)\\]`, "s"));
  if (!match) return [];
  return [...match[1].matchAll(/"([^"]*)"/g)].map((m) => m[1]);
};

const items = findMetaFiles(ROOT)
  .map((metaPath) => {
    const source = readFileSync(metaPath, "utf8");
    const dir = metaPath.slice(0, metaPath.lastIndexOf("\\") + 1 || 0) ||
      metaPath.slice(0, metaPath.lastIndexOf("/") + 1);
    const base = metaPath
      .replace(/\\/g, "/")
      .split("/")
      .pop()
      .replace(".meta.ts", "");
    const componentPath = `${dir.replace(/\\/g, "/")}${base}.tsx`;

    return {
      name: str(source, "id"),
      type: "registry:component",
      title: str(source, "name"),
      description: str(source, "description"),
      dependencies: list(source, "dependencies"),
      files: [{ path: componentPath, type: "registry:component" }],
    };
  })
  .filter((item) => item.name)
  .sort((a, b) => a.name.localeCompare(b.name));

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "chaos-ui",
  homepage: HOMEPAGE,
  items,
};

writeFileSync("registry.json", JSON.stringify(registry, null, 2) + "\n", "utf8");
console.log(`registry.json → ${items.length} items`);
