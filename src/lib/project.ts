/** Turns library entries into a small Vite project: unzip, `npm install`, `npm run dev`. */
import pkg from "../../package.json";
import tokens from "@/styles/tokens.css?raw";
import animations from "@/styles/animations.css?raw";
import utilities from "@/styles/utilities.css?raw";
import globals from "@/styles/globals.css?raw";
import { makeZip } from "@/lib/zip";
import type { ProjectManifest } from "../../scripts/pack/pack";

export type ProjectItem = { kind: ProjectManifest["kind"]; id: string };
export type ProjectFile = { path: string; data: string | Uint8Array };

const versions: Record<string, string> = { ...pkg.devDependencies, ...pkg.dependencies };
const pick = (names: string[]) => Object.fromEntries(names.sort().map((name) => [name, versions[name]]));

function appSource(items: ProjectManifest[]) {
  const imports = items.map((item, i) => `import Item${i} from "@/${item.show.replace(/^src\//, "").replace(/\.tsx$/, "")}";`);
  const body = items.map((item, i) =>
    item.kind === "components"
      ? `      <section className="grid min-h-[60vh] place-items-center gap-6 px-4 py-16">\n        <h2 className="text-sm text-[var(--muted)]">${item.name}</h2>\n        <div className="flex w-full justify-center"><Item${i} /></div>\n      </section>`
      : `      <Item${i} />`,
  );
  return `${imports.join("\n")}\n\nexport function App() {\n  return (\n    <>\n${body.join("\n")}\n    </>\n  );\n}\n`;
}

const LIVE = (server: string) => `
## Live AI

Without credentials the page plays a scripted demo. To let Claude do the work, sign in or set a key, then restart:

\`\`\`bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
\`\`\`

A key can also go in \`.env.local\` as \`ANTHROPIC_API_KEY=...\`. It stays on the server. Or paste one into the form on the page: it is kept in that tab only.

Your own data: add an address in the same form, or in \`ownSources\` in \`${server}\`. Other models or a gateway: \`FLOOR_SIX_HAIKU\`, \`FLOOR_SIX_SONNET\`, \`FLOOR_SIX_OPUS\` and \`ANTHROPIC_BASE_URL\`.

\`npm run dev\` and \`npm run preview\` answer \`/api/floor-six\` themselves. A static host does not: there, run \`handle\` from \`${server}\` as a server function at the same address, behind your own sign-in. To use other agents, write your own \`Crew\` (see \`crew.ts\`).
`;

/** Everything except the pictures, so the checks can build it without a browser. */
export function projectFiles(name: string, items: ProjectManifest[]): ProjectFile[] {
  const files = new Map(items.flatMap((item) => item.files.map(({ path, code }) => [path, code] as const)));
  const used = Object.assign({}, ...items.map((item) => item.packages)) as Record<string, string>;
  const server = [...files.keys()].find((path) => path.endsWith("/server.ts"));
  const router = "react-router-dom" in used;
  const dev = ["@tailwindcss/vite", "@types/node", "@types/react", "@types/react-dom", "@vitejs/plugin-react", "tailwindcss", "typescript", "vite"];
  if ("three" in used) dev.push("@types/three");
  const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

  return [
    {
      path: "package.json",
      data: json({
        name,
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
        dependencies: pick([...new Set([...Object.keys(used), "react", "react-dom"])]),
        devDependencies: pick(dev),
      }),
    },
    {
      path: "README.md",
      data: `# ${items.map((item) => item.name).join(", ")}\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nStart in \`src/App.tsx\`. Colours, corners and speeds are in \`src/styles/tokens.css\`.\n\n${items.map((item) => `- ${item.name}: \`${item.show}\``).join("\n")}\n${server ? LIVE(server) : ""}`,
    },
    {
      path: "index.html",
      data: `<!doctype html>\n<html lang="en" class="dark">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${items[0].name}</title>\n    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
    },
    {
      path: "vite.config.ts",
      data: `import { fileURLToPath } from "node:url";\nimport tailwindcss from "@tailwindcss/vite";\nimport react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\n${server ? `import { agentServer } from "./${server.replace(/\.ts$/, "")}";\n` : ""}\nexport default defineConfig({\n  plugins: [react(), tailwindcss()${server ? ", agentServer()" : ""}],\n  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n});\n`,
    },
    {
      path: "tsconfig.json",
      data: json({
        compilerOptions: { target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, skipLibCheck: true, noEmit: true, types: ["vite/client", "node"], paths: { "@/*": ["./src/*"] } },
        include: ["src"],
      }),
    },
    { path: ".gitignore", data: "node_modules\ndist\n*.local\n" },
    {
      path: "src/main.tsx",
      data: `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\n${router ? 'import { BrowserRouter } from "react-router-dom";\n' : ""}import { App } from "./App";\nimport "./styles/globals.css";\n\ncreateRoot(document.getElementById("root")!).render(\n  <StrictMode>\n    ${router ? "<BrowserRouter><App /></BrowserRouter>" : "<App />"}\n  </StrictMode>,\n);\n`,
    },
    { path: "src/App.tsx", data: appSource(items) },
    { path: "src/styles/globals.css", data: globals },
    { path: "src/styles/tokens.css", data: tokens },
    { path: "src/styles/animations.css", data: animations },
    { path: "src/styles/utilities.css", data: utilities },
    ...[...files].map(([path, data]) => ({ path, data })),
  ];
}

async function get(path: string) {
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response;
}

export async function downloadProject(name: string, wanted: ProjectItem[]) {
  const items = await Promise.all(wanted.map(async ({ kind, id }) => (await get(`r/project/${kind}/${id}.json`)).json() as Promise<ProjectManifest>));
  const assets = [...new Set(items.flatMap((item) => item.assets))];
  const pictures: ProjectFile[] = [];
  // eight at a time: some templates come with more than a hundred frames
  for (let i = 0; i < assets.length; i += 8) {
    pictures.push(
      ...(await Promise.all(assets.slice(i, i + 8).map(async (path) => ({ path: `public/${path}`, data: new Uint8Array(await (await get(path)).arrayBuffer()) })))),
    );
  }
  const blob = makeZip([...projectFiles(name, items), ...pictures].map((file) => ({ ...file, path: `${name}/${file.path}` })));
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
