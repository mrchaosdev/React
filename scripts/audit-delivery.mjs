/**
 * Delivery audit.
 *
 * The React card on every component page claims a package that runs. This is
 * the evidence behind that claim: it walks the real dependency graph for all
 * components — the same module the site ships, loaded through Vite so
 * `import.meta.glob` resolves — and fails when a package would arrive at
 * somebody's project with a dangling import.
 *
 * It also prints, per format, how many components can actually deliver, so
 * "all of them" is a number somebody measured rather than a number somebody hoped.
 *
 *   node scripts/audit-delivery.mjs
 */
import { readFileSync } from "node:fs";
import { createServer } from "vite";
import { inlineCssBlocks } from "./sync-html-css.mjs";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

const { registry } = await server.ssrLoadModule("/src/registry/components.ts");
const { collectPackage } = await server.ssrLoadModule("/src/registry/source-graph.ts");
const { getDelivery } = await server.ssrLoadModule("/src/lib/delivery.ts");

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const declared = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
]);

/** Things a dependency-free HTML file must never contain. */
const HTML_BANNED = [
  [/className=/, "uses className, which is React, not HTML"],
  [/\sfrom\s+["']@\//, "imports through the @/ alias, which does not exist outside this repo"],
  // A JSX comment is the whole braced expression — `{/* … */}`. Matching on
  // the opening alone flags every CSS rule that starts with a comment.
  [/\{\s*\/\*[\s\S]*?\*\/\s*\}/, "contains JSX comment syntax"],
  [/<\/?[A-Z]/, "renders a React component rather than an HTML element"],
];

const failures = [];
const warnings = [];
const counts = {
  react: { verified: 0, "in-review": 0, generated: 0, unavailable: 0 },
  html: { verified: 0, "in-review": 0, generated: 0, unavailable: 0 },
  ai: { verified: 0, generated: 0 },
};

for (const entry of registry) {
  const { meta, dir, file } = entry;
  let sources = [];
  try {
    sources = await entry.loadSource();
  } catch (error) {
    failures.push(`${meta.id}: source load failed — ${error.message}`);
    continue;
  }

  const graph = await collectPackage(dir, file);
  const delivery = getDelivery({ meta, dir, file, graph, sources });

  counts.react[delivery.react.status] += 1;
  counts.html[delivery.html.status] += 1;
  counts.ai[delivery.ai.status] += 1;

  if (!graph.files.some((f) => f.entry)) {
    failures.push(`${meta.id}: entry file src/components/${dir}/${file} is not in the graph`);
  }

  for (const unresolved of graph.unresolved) {
    failures.push(
      `${meta.id}: "${unresolved.specifier}" (from ${unresolved.from}) is not included in the package`,
    );
  }

  for (const name of graph.packages) {
    if (!declared.has(name)) {
      failures.push(`${meta.id}: imports "${name}", which package.json does not declare`);
    }
  }

  // A standalone HTML file only earns the name if it owes nothing to this
  // repo: no React, no build-time aliases, and a stylesheet copy that still
  // matches the component it was taken from.
  const htmlSource = sources.find((source) => source.lang === "html");
  if (htmlSource) {
    const htmlPath = `src/components/${dir}/${htmlSource.file}`;
    const code = htmlSource.code;
    for (const [pattern, problem] of HTML_BANNED) {
      if (pattern.test(code)) failures.push(`${meta.id}: ${htmlSource.file} ${problem}`);
    }
    const cssFile = graph.files.find((f) => f.lang === "css");
    if (cssFile && !code.includes('data-chaos-css="')) {
      failures.push(
        `${meta.id}: ${htmlSource.file} does not inline ${cssFile.name} through a data-chaos-css block`,
      );
    }
    for (const problem of inlineCssBlocks(code, htmlPath).problems) {
      failures.push(`${meta.id}: ${htmlSource.file} ${problem} — run npm run gen:html-css`);
    }
  }

  // `meta.dependencies` is what the page and registry.json advertise; the
  // graph is what the component actually imports. A package the component
  // names directly but does not declare is a missing install line. A package
  // it declares but nothing in the whole graph imports is a lie in the other
  // direction — a shared helper pulling one in indirectly is fine, which is
  // why the two checks read different sets.
  const metaDeps = new Set(meta.dependencies ?? []);
  const missing = graph.directPackages.filter((name) => !metaDeps.has(name));
  const used = new Set(graph.packages);
  const extra = [...metaDeps].filter((name) => !used.has(name));
  if (missing.length) {
    warnings.push(`${meta.id}: meta.dependencies is missing ${missing.join(", ")}`);
  }
  if (extra.length) {
    warnings.push(`${meta.id}: meta.dependencies lists unused ${extra.join(", ")}`);
  }
}

// What people actually install and download: every item has to pack, name its
// packages, and bring its own colours under names that cannot clash.
const { listEntries, registryItem, projectManifest } = await server.ssrLoadModule("/scripts/pack/pack.ts");
let packed = 0;
for (const entry of await listEntries()) {
  const label = `${entry.kind}/${entry.id}`;
  try {
    const project = projectManifest(entry);
    for (const [name, version] of Object.entries(project.packages)) {
      if (!version) failures.push(`${label}: imports "${name}", which package.json does not declare`);
    }
    if (entry.kind !== "templates") {
      const item = registryItem(entry);
      const tokens = new Set(Object.keys(item.css?.[":root"] ?? {}));
      // some components set variables of their own, and those travel in the code
      const code = item.files.map((file) => file.content).join("\n");
      const own = (name) => new RegExp(`${name}("|\\s*:)`).test(code);
      for (const { path, content } of item.files) {
        for (const [, name] of content.matchAll(/var\((--chaos-(?!pan)[\w-]+)/g)) {
          if (!tokens.has(name) && !own(name)) failures.push(`${label}: ${path} reads ${name}, which does not ship with it`);
        }
        if (/var\(--(background|foreground|muted|primary|surface|border)\b/.test(content)) failures.push(`${label}: ${path} still reads this site's own colour names`);
      }
    }
    packed += 1;
  } catch (error) {
    failures.push(`${label}: ${error.message}`);
  }
}

await server.close();

const total = registry.length;
console.log(`components: ${total}`);
console.log(
  `react:  ${counts.react.verified} verified · ${counts.react["in-review"]} in review`,
);
console.log(
  `html:   ${counts.html.verified} verified · ${counts.html["in-review"]} in review · ${counts.html.unavailable} not available`,
);
console.log(`packed: ${packed} items to install or download`);
console.log(`ai:     ${counts.ai.verified} verified · ${counts.ai.generated} generated`);

if (warnings.length) {
  console.log(`\nwarnings: ${warnings.length}`);
  for (const warning of warnings) console.log("  !", warning);
}

if (failures.length) {
  console.log(`\nfailures: ${failures.length}`);
  for (const failure of failures) console.log("  ✗", failure);
  process.exit(1);
}

console.log("\ndelivery audit passed");
