import tokens from "@/styles/tokens.css?raw";
import animations from "@/styles/animations.css?raw";
import utilities from "@/styles/utilities.css?raw";
import { makePortable, printCss } from "@/lib/portable";
import type { ComponentMeta, DeliveryStatus } from "@/types/component";
import type { PackageFile, PackageGraph, UnresolvedImport } from "@/registry/source-graph";
import { buildUsageSource, componentNameOf } from "@/lib/usage";

export type SourceFile = { file: string; code: string; lang: string };

export type ReactDelivery = {
  status: DeliveryStatus;
  files: PackageFile[];
  packages: string[];
  unresolved: UnresolvedImport[];
  usesAlias: boolean;
  /** Whether the component needs a `"use client"` boundary in an RSC framework. */
  clientOnly: boolean;
  /** What the status is based on, in one line the UI can show verbatim. */
  evidence: string;
};

export type HtmlDelivery = {
  status: DeliveryStatus;
  file?: SourceFile;
  evidence: string;
};

export type AiDelivery = {
  status: "generated" | "verified";
  /** True when the component ships a hand-written `.prompt.md`. */
  authored: boolean;
  evidence: string;
};

export type DeliveryCapability = {
  react: ReactDelivery;
  html: HtmlDelivery;
  ai: AiDelivery;
};

export const STATUS_LABEL: Record<DeliveryStatus, string> = {
  verified: "Verified",
  "in-review": "In review",
  generated: "Generated",
  unavailable: "Not available",
};

/**
 * Hooks and browser APIs that make a component client-only under React Server
 * Components. Worth surfacing before somebody pastes it into an `app/` route
 * and gets a build error instead of a component.
 */
/**
 * Under React Server Components, any hook call at all — `useMemo` and `useId`
 * included, custom hooks with them — needs a client boundary, as does any
 * event handler or direct reach for `window`/`document`.
 */
const CLIENT_ONLY =
  /\buse[A-Z]\w*\(|\b(createPortal|window\.|document\.)|\son(?:Click|Mouse|Pointer|Touch|Key|Focus|Blur|Scroll|Wheel|Drag|Change|Input|Submit)\w*=/;

/** Libraries that are client-only whatever the component does with them. */
const CLIENT_PACKAGES = new Set([
  "motion",
  "framer-motion",
  "gsap",
  "three",
  "ogl",
  "@react-three/fiber",
  "@react-three/drei",
]);

export type DeliveryInput = {
  meta: ComponentMeta;
  dir: string;
  file: string;
  graph: PackageGraph;
  sources: SourceFile[];
};

/**
 * Derives one delivery status per format.
 *
 * Almost everything is read off the source graph, because a filesystem fact
 * cannot drift the way a hand-maintained flag does. The two things a file
 * cannot tell us — whether the HTML was opened in a browser, whether a human
 * read the prompt — come from `meta.delivery`, and default to the cautious
 * answer when absent. A component's own `status: "stable"` deliberately has
 * no vote here: shipping a stable React component says nothing about whether
 * its HTML twin runs.
 */
export function getDelivery({ meta, graph, sources }: DeliveryInput): DeliveryCapability {
  // Any file in the package is enough: a shared hook full of effects makes
  // the component client-only just as surely as the component doing it itself.
  const clientOnly =
    graph.files.some((f) => CLIENT_ONLY.test(f.code)) ||
    graph.packages.some((name) => CLIENT_PACKAGES.has(name));

  // The React path is the source this repo itself typechecks and builds. Once
  // the graph closes over every internal import, a paste of these files is the
  // same code running on this page — that is the evidence, not a guess.
  const reactStatus: DeliveryStatus = graph.unresolved.length ? "in-review" : "verified";
  const react: ReactDelivery = {
    status: reactStatus,
    files: graph.files,
    packages: graph.packages,
    unresolved: graph.unresolved,
    usesAlias: graph.usesAlias,
    clientOnly,
    evidence: graph.unresolved.length
      ? `${graph.unresolved.length} import${graph.unresolved.length === 1 ? "" : "s"} could not be resolved into the package.`
      : "Built from the files this site compiles; every internal import is included.",
  };

  const htmlFile = sources.find((source) => source.lang === "html");
  const declared = meta.delivery?.html;
  const html: HtmlDelivery = htmlFile
    ? {
        status: declared === "verified" ? "verified" : "in-review",
        file: htmlFile,
        evidence:
          declared === "verified"
            ? "Passed desktop, mobile and reduced-motion browser checks."
            : "Standalone file ships with the component but has no recorded browser pass yet.",
      }
    : {
        status: "unavailable",
        evidence: "No standalone HTML ships with this component.",
      };

  const authored = sources.some((source) => source.file.endsWith(".prompt.md"));
  const ai: AiDelivery = {
    status: meta.delivery?.ai === "verified" ? "verified" : "generated",
    authored,
    evidence:
      meta.delivery?.ai === "verified"
        ? "Hand-written prompt, reviewed end to end."
        : authored
          ? "Hand-written prompt, not yet reviewed line by line."
          : "Assembled from this component's metadata and source.",
  };

  return { react, html, ai };
}

// ---------------------------------------------------------------------------
// React package
// ---------------------------------------------------------------------------

function installCommand(packages: string[]): string | null {
  return packages.length ? `npm install ${packages.join(" ")}` : null;
}

function plural(count: number, noun: string, many = `${noun}s`) {
  return `${count} ${count === 1 ? noun : many}`;
}

export type PackageTextInput = {
  meta: ComponentMeta;
  dir: string;
  file: string;
  react: ReactDelivery;
};

/**
 * Everything one paste has to contain for the component to run: the install
 * command, the destination tree, every production file, a usage example and
 * the caveats that would otherwise be discovered the hard way.
 *
 * Demo and metadata files are deliberately left out — they exist to document
 * the component on this site, not to make it work in somebody else's app.
 */
export function buildReactPackage({ meta, dir, file, react }: PackageTextInput): string {
  const install = installCommand(react.packages);
  const { codes, css: theme } = makePortable(react.files.map((f) => f.code), { tokens, animations, utilities });
  const tree = react.files.map((f) => `  ${f.path}`).join("\n");
  const bodies = react.files
    .map((f, i) => `### ${f.path}\n\n\`\`\`${f.lang}\n${codes[i].trimEnd()}\n\`\`\``)
    .join("\n\n");

  const notes: string[] = [];
  if (react.usesAlias) {
    notes.push(
      "- These files import through the `@/` alias, which maps to `src/`. Configure the alias (tsconfig `paths` + bundler) or rewrite the imports as relative paths.",
    );
  }
  const css = react.files.filter((f) => f.lang === "css");
  if (css.length) {
    notes.push(
      css.length === 1
        ? "- One stylesheet ships with the component and is imported from the component file. Keep it next to the component, or move the import to wherever your project collects CSS."
        : `- ${css.length} stylesheets ship with the component and are imported from it. Keep them alongside the component, or move the imports to wherever your project collects CSS.`,
    );
  }
  if (react.clientOnly) {
    notes.push(
      '- Client-only: it uses browser APIs and React state. Under the Next.js App Router (or any RSC setup), put `"use client"` at the top of the component file.',
    );
  }
  if (meta.reducedMotion) {
    notes.push("- Honours `prefers-reduced-motion`; keep that branch when adapting it.");
  }
  if (react.unresolved.length) {
    notes.push(
      `- Incomplete: ${react.unresolved
        .map((u) => `\`${u.specifier}\` (from ${u.from})`)
        .join(", ")} could not be included. Resolve these by hand before use.`,
    );
  }

  return `# ${meta.name} — React package

${meta.description}

## 1. Install

${install ? `\`\`\`bash\n${install}\n\`\`\`` : "No dependencies beyond React."}

## 2. Files (${react.files.length})

\`\`\`text
${tree}
\`\`\`

## 3. Source

${bodies}
${
    Object.keys(theme).length
      ? `\n### Add to your main stylesheet, after \`@import "tailwindcss"\`\n\n\`\`\`css\n${printCss(theme)}\n\`\`\`\n`
      : ""
  }
## 4. Usage

\`\`\`tsx
${buildUsageSource({ meta, dir, file })}
\`\`\`

## 5. Before you run it

${notes.length ? notes.join("\n") : "- Nothing else. Paste the files and import the component."}
`;
}

// ---------------------------------------------------------------------------
// Copy results — what happened, and what to do next
// ---------------------------------------------------------------------------

export type CopyResult = {
  title: string;
  /** One line of facts: file count, dependency count, and so on. */
  summary: string;
  steps: string[];
};

export function reactCopyResult(meta: ComponentMeta, react: ReactDelivery): CopyResult {
  const entry = react.files.find((f) => f.entry);
  const name = entry?.name.replace(".tsx", "") ?? componentNameOf(meta);
  const folder = entry?.path.replace(/\/[^/]+$/, "") ?? "src/components";
  const steps = [
    `Create ${folder}/ in your project`,
    "Paste each file at the path shown in the package",
  ];
  if (react.packages.length) steps.push(`Run ${installCommand(react.packages)}`);
  if (react.usesAlias) steps.push("Make sure the `@/` → `src/` alias resolves");
  steps.push(`Import and render <${name} />`);

  return {
    title: "Copied React package",
    summary: [
      plural(react.files.length, "file"),
      react.packages.length
        ? plural(react.packages.length, "dependency", "dependencies")
        : "no dependencies",
    ].join(" · "),
    steps,
  };
}

export function htmlCopyResult(meta: ComponentMeta): CopyResult {
  const slug = meta.id;
  return {
    title: "Copied standalone HTML",
    summary: "No build step · No dependencies",
    steps: [
      `Paste it into the document body, or save it as ${slug}.html`,
      "Open the file directly in a browser — nothing to compile",
      "Check it against your own theme tokens; the file falls back to its own colours",
    ],
  };
}

export function promptCopyResult(targetLabel: string, referenceCount: number): CopyResult {
  return {
    title: `Copied prompt for ${targetLabel}`,
    summary: referenceCount
      ? `Includes ${plural(referenceCount, "reference file")}`
      : "Specification only · no source attached",
    steps: [
      "Open your coding agent at the root of the target project",
      "Paste the prompt as the first message",
      "Review the diff it proposes before applying it",
    ],
  };
}
