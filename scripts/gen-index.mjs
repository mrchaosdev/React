/**
 * Generates the barrel index.ts for every component folder.
 * Run after adding a component: node scripts/gen-index.mjs
 */
import { readdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src/components";

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (!statSync(path).isDirectory()) continue;
    const files = readdirSync(path);
    const meta = files.find((f) => f.endsWith(".meta.ts"));
    if (!meta) {
      walk(path);
      continue;
    }
    const base = meta.replace(".meta.ts", "");
    const metaExport =
      base.charAt(0).toLowerCase() + base.slice(1) + "Meta";
    const lines = [
      `export * from "./${base}";`,
      `export { ${metaExport} } from "./${base}.meta";`,
      "",
    ];
    writeFileSync(join(path, "index.ts"), lines.join("\n"), "utf8");
    console.log("index.ts →", path);
  }
}

walk(ROOT);
