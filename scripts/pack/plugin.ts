/**
 * Serves what people install:
 *
 *   /r/<id>.json             component, for `npx shadcn add`
 *   /r/sections/<id>.json    section, for `npx shadcn add`
 *   /r/project/<kind>/<id>.json   files, packages and pictures for the "Download project" button
 *   /r/registry.json         index of everything above
 *
 * In dev each file is made when asked for, so it is never out of date. A build writes them all.
 */
import type { Plugin } from "vite";
import { listEntries, projectManifest, registryItem, type Entry } from "./pack";

const itemPath = (entry: Entry) => (entry.kind === "sections" ? `r/sections/${entry.id}.json` : `r/${entry.id}.json`);
const projectPath = (entry: Entry) => `r/project/${entry.kind}/${entry.id}.json`;

function index(entries: Entry[]) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "chaos-ui",
    homepage: "/",
    items: entries
      .filter((entry) => entry.kind !== "templates")
      .map((entry) => ({ name: entry.kind === "sections" ? `sections/${entry.id}` : entry.id, title: entry.name, description: entry.description })),
  };
}

export function packPlugin(): Plugin {
  return {
    name: "chaos-pack",
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = decodeURIComponent((request.url ?? "").split("?")[0]).slice(1);
        if (!path.startsWith("r/") || !path.endsWith(".json")) return next();
        try {
          const entries = await listEntries();
          const item = entries.find((entry) => entry.kind !== "templates" && itemPath(entry) === path);
          const project = entries.find((entry) => projectPath(entry) === path);
          const body = path === "r/registry.json" ? index(entries) : item ? registryItem(item) : project ? projectManifest(project) : null;
          response.statusCode = body ? 200 : 404;
          response.setHeader("content-type", "application/json; charset=utf-8");
          response.end(JSON.stringify(body ?? { error: `No such item: ${path}` }, null, 2));
        } catch (error) {
          next(error);
        }
      });
    },
    async generateBundle() {
      const entries = await listEntries();
      const emit = (fileName: string, body: unknown) => this.emitFile({ type: "asset", fileName, source: JSON.stringify(body) });
      emit("r/registry.json", index(entries));
      for (const entry of entries) {
        if (entry.kind !== "templates") emit(itemPath(entry), registryItem(entry));
        emit(projectPath(entry), projectManifest(entry));
      }
    },
  };
}
