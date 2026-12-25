/**
 * Keeps the standalone HTML files in step with the component CSS they copy.
 *
 * A `.html` file next to a component inlines that component's stylesheet so it
 * runs with no build step. Two copies of the same CSS is exactly the kind of
 * thing that silently drifts, so the copy is marked:
 *
 *     <style data-chaos-css="hologram-card.css"> … </style>
 *
 * This refills every marked block from the real file. The delivery audit calls
 * the same function in check mode, so drift fails the build instead of
 * shipping to whoever copies the HTML.
 *
 *   node scripts/sync-html-css.mjs          # rewrite
 *   node scripts/sync-html-css.mjs --check  # report only, exit 1 on drift
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = "src/components";
const BLOCK = /<style data-chaos-css="([^"]+)">\n([\s\S]*?)\n<\/style>/g;

/** Two spaces, matching the indent of everything else inside the file. */
function indent(css) {
  return css
    .trimEnd()
    .split("\n")
    .map((line) => (line.trim() ? `  ${line}` : ""))
    .join("\n");
}

/**
 * Refills every `data-chaos-css` block in one HTML file from the real
 * stylesheet. Returns the rewritten text plus whatever was found out of date.
 */
export function inlineCssBlocks(html, htmlPath) {
  const problems = [];
  const next = html.replace(BLOCK, (match, cssName, current) => {
    let css;
    try {
      css = readFileSync(join(dirname(htmlPath), cssName), "utf8");
    } catch {
      problems.push(`references ${cssName}, which does not exist`);
      return match;
    }
    const body = indent(css);
    if (body === current) return match;
    problems.push(`inlined ${cssName} is out of date`);
    return `<style data-chaos-css="${cssName}">\n${body}\n</style>`;
  });
  return { next, problems };
}

export function htmlFiles(dir = ROOT, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) htmlFiles(path, out);
    else if (entry.endsWith(".html")) out.push(path);
  }
  return out;
}

function main() {
  const check = process.argv.includes("--check");
  const stale = [];
  let written = 0;

  for (const htmlPath of htmlFiles()) {
    const html = readFileSync(htmlPath, "utf8");
    const { next, problems } = inlineCssBlocks(html, htmlPath);
    for (const problem of problems) stale.push(`${htmlPath}: ${problem}`);
    if (next !== html && !check) {
      writeFileSync(htmlPath, next, "utf8");
      written += 1;
    }
  }

  if (check) {
    if (stale.length) {
      console.log(`out of sync: ${stale.length}`);
      for (const line of stale) console.log("  ✗", line);
      console.log("\nrun: npm run gen:html-css");
      process.exit(1);
    }
    console.log("html css blocks are in sync");
    return;
  }
  console.log(written ? `updated ${written} file(s)` : "html css blocks already in sync");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
