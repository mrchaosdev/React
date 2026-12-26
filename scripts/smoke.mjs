/**
 * Render smoke test.
 *
 * Boots Vite in SSR mode, renders every page and every registry demo to a
 * string, and fails on the first error. Catches broken imports, bad hook
 * usage and crashing render paths without needing a browser.
 *
 *   node scripts/smoke.mjs
 */
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { createServer } from "vite";

// VS Code terminals on Windows can start in "c:\\" while Vite resolves to "C:\\".
// Node treats those as two places and loads React twice, so restart from the real path.
const self = fileURLToPath(import.meta.url);
const real = realpathSync.native(self);
if (self !== real && !process.env.SMOKE_RESTARTED) {
  const { status } = spawnSync(process.execPath, [real], {
    cwd: realpathSync.native(process.cwd()),
    env: { ...process.env, SMOKE_RESTARTED: "1" },
    stdio: "inherit",
  });
  process.exit(status ?? 1);
}

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", {
  url: "http://localhost/",
  pretendToBeVisual: true,
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", {
  value: dom.window.navigator,
  configurable: true,
});
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.CSS = dom.window.CSS;
globalThis.getComputedStyle = dom.window.getComputedStyle;
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);

dom.window.matchMedia = (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
});
globalThis.matchMedia = dom.window.matchMedia;

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.IntersectionObserver = NoopObserver;
globalThis.ResizeObserver = NoopObserver;
dom.window.IntersectionObserver = NoopObserver;
dom.window.ResizeObserver = NoopObserver;

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

const failures = [];
let passed = 0;

const React = (await import("react")).default;
const { renderToString } = await import("react-dom/server");
const { MemoryRouter } = await import("react-router-dom");
const { Providers } = await server.ssrLoadModule("/src/app/providers.tsx");

function render(label, element) {
  try {
    renderToString(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(Providers, null, element),
      ),
    );
    passed += 1;
  } catch (error) {
    failures.push(`${label}: ${error.message}`);
  }
}

// --- pages -----------------------------------------------------------------
const PAGES = [
  "/src/pages/HomePage.tsx",
  "/src/pages/ComponentsPage.tsx",
  "/src/pages/ComponentDetailPage.tsx",
  "/src/pages/SectionsPage.tsx",
  "/src/pages/SectionDetailPage.tsx",
  "/src/pages/SectionFramePage.tsx",
  "/src/pages/TemplatesPage.tsx",
  "/src/pages/TemplateDetailPage.tsx",
  "/src/pages/PlaygroundPage.tsx",
  "/src/pages/SavedPage.tsx",
  "/src/pages/LabPage.tsx",
  "/src/pages/NotFoundPage.tsx",
];

for (const page of PAGES) {
  try {
    const module = await server.ssrLoadModule(page);
    render(page, React.createElement(module.default));
  } catch (error) {
    failures.push(`${page} (import): ${error.message}`);
  }
}

// --- shell -----------------------------------------------------------------
const SHELL = [
  ["/src/components/site/SiteHeader.tsx", "SiteHeader", {}],
  ["/src/components/site/SiteFooter.tsx", "SiteFooter", {}],
  ["/src/components/site/DocsSidebar.tsx", "DocsSidebar", { kind: "components" }],
  ["/src/components/site/DocsLayout.tsx", "DocsLayout", { kind: "sections" }],
];

for (const [path, exportName, props] of SHELL) {
  try {
    const module = await server.ssrLoadModule(path);
    render(path, React.createElement(module[exportName], props));
  } catch (error) {
    failures.push(`${path} (import): ${error.message}`);
  }
}

// --- every registry demo ---------------------------------------------------
const { registry } = await server.ssrLoadModule("/src/registry/components.ts");
for (const entry of registry) {
  try {
    const Demo = await entry.loadDemo();
    render(`demo:${entry.meta.id}`, React.createElement(Demo));
  } catch (error) {
    failures.push(`demo:${entry.meta.id}: ${error.message}`);
  }
  if (!entry.loadCard) continue;
  try {
    const Card = await entry.loadCard();
    render(`card:${entry.meta.id}`, React.createElement(Card));
  } catch (error) {
    failures.push(`card:${entry.meta.id}: ${error.message}`);
  }
}

// --- every section ---------------------------------------------------------
const { sections } = await server.ssrLoadModule("/src/registry/sections.ts");
for (const section of sections) {
  try {
    const Component = await section.loadDemo();
    render(`section:${section.id}`, React.createElement(Component));
  } catch (error) {
    failures.push(`section:${section.id}: ${error.message}`);
  }
}

// --- every playground preset ------------------------------------------------
const { playgrounds, defaultProps } = await server.ssrLoadModule(
  "/src/registry/playground.ts",
);
for (const config of playgrounds) {
  try {
    const module = await config.load();
    const Component = module[config.tag];
    render(`playground:${config.id}`, React.createElement(Component, defaultProps(config)));
  } catch (error) {
    failures.push(`playground:${config.id}: ${error.message}`);
  }
}

// --- templates -------------------------------------------------------------
const { templates } = await server.ssrLoadModule("/src/registry/templates.ts");
for (const template of templates) {
  try {
    const module = await template.load();
    render(`template:${template.id}`, React.createElement(module.default));
  } catch (error) {
    failures.push(`template:${template.id}: ${error.message}`);
  }
}

await server.close();

console.log(`rendered ok: ${passed}`);
if (failures.length) {
  console.log(`\nfailures: ${failures.length}`);
  for (const failure of failures) console.log("  ✗", failure);
  process.exit(1);
}
console.log("smoke test passed");
