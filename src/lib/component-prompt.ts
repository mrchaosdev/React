import type { ComponentMeta, Engine } from "@/types/component";

export type PromptSource = {
  file: string;
  code: string;
  lang: string;
};

export type PromptTarget = "react" | "next" | "vue" | "svelte" | "html";
export type PromptStyling = "project" | "tailwind" | "css-modules" | "plain";
export type PromptOutput = "single" | "files" | "patch";
export type PromptDependencies = "keep" | "reduce" | "none";

export type PromptOptions = {
  target: PromptTarget;
  styling: PromptStyling;
  output: PromptOutput;
  dependencies: PromptDependencies;
  /** Attach the production source. Off by default — most agents work better
   *  from a specification than from 600 lines of somebody else's project. */
  includeSource: boolean;
};

export const DEFAULT_PROMPT_OPTIONS: PromptOptions = {
  target: "react",
  styling: "project",
  output: "files",
  dependencies: "keep",
  includeSource: false,
};

export const TARGET_LABEL: Record<PromptTarget, string> = {
  react: "React",
  next: "Next.js",
  vue: "Vue",
  svelte: "Svelte",
  html: "HTML/CSS/JS",
};

export const STYLING_LABEL: Record<PromptStyling, string> = {
  project: "Project styles",
  tailwind: "Tailwind",
  "css-modules": "CSS Modules",
  plain: "Plain CSS",
};

export const OUTPUT_LABEL: Record<PromptOutput, string> = {
  single: "One file",
  files: "Multiple files",
  patch: "Patch my project",
};

export const DEPENDENCIES_LABEL: Record<PromptDependencies, string> = {
  keep: "Keep as-is",
  reduce: "Reduce",
  none: "Dependency-free",
};

const TARGET_RULES: Record<PromptTarget, string[]> = {
  react: [
    "Write a function component with hooks. No class components, no framework-specific directives.",
    "Clean up every timer, listener, observer and animation frame in the effect's teardown.",
  ],
  next: [
    'Mark the component `"use client"`. It touches browser APIs and cannot render on the server.',
    "Never read `window`, `document` or `matchMedia` during render — only inside effects or event handlers.",
    "Keep the client boundary as small as possible; leave the surrounding page a server component.",
  ],
  vue: [
    "Write a single-file component using `<script setup>` and the Composition API.",
    "Use `onMounted` for setup and `onBeforeUnmount` for teardown; template refs replace React refs.",
    "Map React props to `defineProps` with the same names, types and defaults.",
  ],
  svelte: [
    "Write a Svelte 5 component using runes (`$props`, `$state`, `$effect`).",
    "Return the cleanup function from `$effect` rather than using a separate destroy hook.",
    "Map React props to `$props()` with the same names, types and defaults.",
  ],
  html: [
    "No build step, no framework, no bundler: one block of semantic HTML, CSS and vanilla JavaScript that runs when pasted into a page.",
    "Scope every class name and CSS custom property so the snippet cannot collide with the host page.",
    "Expose explicit `init` and `destroy` entry points in place of framework lifecycle hooks, and call `destroy` on teardown.",
    "Read configuration from `data-` attributes on the host element instead of props.",
    "Fall back to literal colour values when the host page defines no design tokens.",
  ],
};

const STYLING_RULES: Record<PromptStyling, string> = {
  project:
    "Match the styling system already in the project. Read a few neighbouring components first and copy their conventions, tokens and spacing scale. Do not introduce a second styling system.",
  tailwind:
    "Style with Tailwind utility classes. Use arbitrary values only where no scale value fits, and keep colours on theme tokens rather than literal hexes.",
  "css-modules":
    "Style with a co-located CSS Module. Keep class names local, expose theming through CSS custom properties, and avoid global selectors.",
  plain:
    "Style with plain CSS in one stylesheet. Namespace every class, and expose theming through CSS custom properties with literal fallbacks.",
};

const OUTPUT_RULES: Record<PromptOutput, string> = {
  single:
    "Deliver one self-contained file. Inline the styles and helpers rather than creating extra modules.",
  files:
    "Deliver each concern as its own file — component, styles, hooks, utilities — and state the destination path above every one.",
  patch:
    "Work inside my existing project: reuse its utilities, place files where comparable components already live, and show the change as a diff against the current files. Do not restructure anything unrelated.",
};

const DEPENDENCY_RULES: Record<PromptDependencies, string> = {
  keep:
    "Keep the original rendering engine and libraries. Reuse the versions the project already has instead of adding duplicates.",
  reduce:
    "Prefer what the project already depends on, and platform APIs over new libraries — but only where the behaviour survives intact. List anything you drop and what it costs visually.",
  none:
    "Implement it without runtime dependencies if that is genuinely possible. If it is not — the effect needs WebGL, a physics solver, or a timeline engine — say so in one paragraph before writing any code, and then implement the closest honest version, naming what differs.",
};

/**
 * Engine-specific requirements.
 *
 * A generic "reproduce the reference" instruction is too weak for the things
 * that actually break in a port: a canvas that never caps DPR, a GSAP
 * timeline nobody kills, a shader silently upgraded from 2D. Each engine gets
 * the constraints that engine really has.
 */
const ENGINE_RULES: Record<Engine, string[]> = {
  css: [
    "Keep it dependency-free: this is CSS work, not a JavaScript animation.",
    "Preserve pseudo-elements, keyframes, custom properties and the exact timing functions — they are the effect.",
    "Keep colours on design tokens with literal fallbacks so the effect survives a theme swap.",
  ],
  svg: [
    "Keep the SVG inline so CSS and JavaScript can reach its nodes; do not turn it into an `<img>`.",
    "Preserve `viewBox`, aspect ratio and path data exactly; scale through CSS, not by rewriting coordinates.",
    "Mark decorative SVG `aria-hidden`, and give meaningful SVG a `role` and a title.",
  ],
  motion: [
    "Ask whether the project already has an animation library before adding one.",
    "Only translate to CSS transitions or the Web Animations API where the motion survives intact — spring physics, gesture tracking and layout animation usually do not.",
    "Cancel every running animation and remove every listener on unmount.",
  ],
  gsap: [
    "Ask whether the project already has an animation library before adding one.",
    "Register plugins once, and build timelines inside a scoped context so a single teardown call kills all of them.",
    "Kill timelines, ScrollTriggers and listeners on unmount — an orphaned ScrollTrigger survives navigation and corrupts later scroll behaviour.",
    "Only translate to CSS or the Web Animations API where the choreography survives intact.",
  ],
  canvas: [
    "Cap the device pixel ratio (2 is the usual ceiling) and resize the backing store on element resize, not on window resize alone.",
    "Pause the loop when the element leaves the viewport and when the tab is hidden.",
    "Under `prefers-reduced-motion`, paint one static frame instead of animating.",
    "Cancel the animation frame and disconnect every observer on teardown.",
    "Do not upgrade this to WebGL. Canvas 2D is the intended cost.",
  ],
  three: [
    "Keep the rendering engine: this effect needs the GPU and a 2D fallback would not be the same component.",
    "State the bundle cost up front, and load it lazily and client-side only.",
    "Dispose geometries, materials, textures and the renderer on unmount, and stop the render loop.",
    "Cap the pixel ratio, and pause rendering when the canvas is off-screen or the tab is hidden.",
    "Do not promise a dependency-free HTML equivalent; it does not exist for this component.",
  ],
  mixed: [
    "This component combines engines. Keep each one doing what it currently does rather than unifying them.",
    "Give every engine its own explicit teardown.",
  ],
};

/** Requirements that come from what the component is, not how it renders. */
const CATEGORY_RULES: Partial<Record<ComponentMeta["category"], string[]>> = {
  scroll: [
    "State clearly which element scrolls — the page or an internal container — and keep the effect attached to that one.",
    "Read scroll position through a passive listener or an observer; never through a layout-thrashing loop.",
    "Provide a non-scroll fallback for reduced motion, and make sure the content is readable with the effect off.",
  ],
  cursor: [
    "Pointer events, not mouse events, and a sensible fallback on touch devices — usually disabling the effect rather than faking a cursor.",
    "Never let the effect swallow clicks: overlays need `pointer-events: none`.",
    "Respect reduced motion by shortening or removing the trailing animation.",
  ],
  navigation: [
    "Keyboard first: arrow keys, Home/End, Escape and a visible focus ring, with `aria-current` on the active item.",
    "Keep it usable when JavaScript has not run yet — links stay links.",
    "Announce state changes through ARIA rather than through colour alone.",
  ],
  data: [
    "Define the input data shape explicitly and validate it before rendering; empty and single-point datasets must not crash.",
    "Format numbers and dates through `Intl`, not by hand.",
    "Give the visual a text equivalent — a caption, table or `aria-label` — so the data is not colour-only.",
  ],
  text: [
    "Keep the original text in the DOM as readable text; splitting into spans must not break selection, search or screen readers.",
    "Set the whole string in the accessible name when the animation reveals it character by character.",
  ],
};

export type ComponentPromptInput = {
  meta: ComponentMeta;
  componentFile: string;
  componentDir: string;
  sources: PromptSource[];
  options?: Partial<PromptOptions>;
};

function bullets(lines: string[]): string {
  return lines.map((line) => `- ${line}`).join("\n");
}

/**
 * The stack the answer has to fit, as a block that can sit on top of either a
 * generated prompt or a hand-written one — a `.prompt.md` is written stack-
 * agnostically, so it still needs to be told where the code is going.
 */
export function promptDeliverySection(options: PromptOptions): string {
  return `## Delivery

- Target: ${TARGET_LABEL[options.target]}
- Styling: ${STYLING_RULES[options.styling]}
- Output: ${OUTPUT_RULES[options.output]}
- Dependencies: ${DEPENDENCY_RULES[options.dependencies]}
`;
}

/**
 * The rules that come from the target stack alone. `buildComponentPrompt`
 * folds these into its Requirements section; a hand-written prompt needs them
 * appended, since it was written without knowing the destination.
 */
export function promptTargetRequirements(options: PromptOptions): string {
  return `## ${TARGET_LABEL[options.target]} requirements

${bullets(TARGET_RULES[options.target])}
`;
}

/** The production files worth attaching — never demos, metadata or prompts. */
export function referenceSources(sources: PromptSource[]): PromptSource[] {
  return sources.filter(
    (source) =>
      !source.file.endsWith(".meta.ts") &&
      !source.file.endsWith(".demo.tsx") &&
      !source.file.endsWith(".prompt.md") &&
      !source.file.endsWith(".html"),
  );
}

/**
 * Builds a coding-agent prompt from the same metadata and source that power
 * the component page, aimed at one concrete stack rather than at "whatever
 * you happen to have".
 *
 * A hand-authored `*.prompt.md` can still replace this wholesale, but every
 * registry entry gets a targeted prompt without another file to keep in sync.
 */
export function buildComponentPrompt({
  meta,
  componentFile,
  componentDir,
  sources,
  options,
}: ComponentPromptInput): string {
  const opts = { ...DEFAULT_PROMPT_OPTIONS, ...options };

  const props = meta.props?.length
    ? meta.props
        .map((prop) => {
          const fallback = prop.default === undefined ? "required" : `default: ${prop.default}`;
          const description = prop.description ? ` — ${prop.description}` : "";
          return `- \`${prop.name}\`: \`${prop.type}\` (${fallback})${description}`;
        })
        .join("\n")
    : "- No documented public props. Keep the API of the reference source.";

  const dependencies = meta.dependencies.length
    ? meta.dependencies.map((dependency) => `\`${dependency}\``).join(", ")
    : "none";

  const rules = [
    ...(ENGINE_RULES[meta.engine] ?? []),
    ...(CATEGORY_RULES[meta.category] ?? []),
    ...TARGET_RULES[opts.target],
  ];

  const notes = meta.notes?.length ? bullets(meta.notes) : null;
  const a11y = meta.a11y?.length
    ? bullets(meta.a11y)
    : bullets([
        "Keep semantic HTML, keyboard access and visible focus.",
        meta.reducedMotion
          ? "Honour `prefers-reduced-motion`; the component already does."
          : "Honour `prefers-reduced-motion` if you add motion.",
      ]);

  const references = opts.includeSource
    ? referenceSources(sources)
        .map((source) => `### ${source.file}\n\n\`\`\`${source.lang}\n${source.code.trimEnd()}\n\`\`\``)
        .join("\n\n")
    : "";

  const referenceSection = opts.includeSource
    ? `\n## Reference implementation\n\nThis is the behavioural source of truth, written for React with a \`@/\` path alias. Adapt it to my project — do not carry its imports across verbatim.\n\n${
        references ||
        "The registry exposed no source file. Rebuild the component from the specification above."
      }\n`
    : `\n## Reference\n\nNo source is attached. Implement from the specification above; ask me for the original source if a behaviour is ambiguous.\n`;

  const orientation =
    opts.target === "html"
      ? "Before writing anything, look at the page this will live in: its markup conventions, CSS structure, custom properties and existing scripts. Then build this so it drops in without fighting anything already there."
      : "Before writing anything, read enough of my project to match it: framework version, rendering model, styling system, design tokens, file layout and existing dependencies. Then build this component so it looks like it was always there.";

  return `# Implement ${meta.name} in my ${TARGET_LABEL[opts.target]} project

${meta.description}

${orientation}

${promptDeliverySection(opts)}
## Component

- Name: ${meta.name}
- Category: ${meta.category}
- Original engine: ${meta.engine}
- Original dependencies: ${dependencies}
- Performance profile: ${meta.performance}
- Mobile behaviour: ${meta.mobile}
- Reduced motion: ${meta.reducedMotion ? "supported, keep it" : "no motion to reduce"}
- Concepts: ${meta.tags.join(", ")}
- Original location: \`src/components/${componentDir}/${componentFile}\`

## Public API

Reproduce these options using my project's conventions:

${props}

## Requirements

${bullets(rules)}
${notes ? `\n## Performance\n\n${notes}\n` : ""}
## Accessibility

${a11y}

## Deliverables

1. Complete, runnable code — no pseudocode, no placeholders, no omitted sections.
2. Every supporting file it needs: styles, hooks, utilities, shaders, assets.
3. A minimal usage example.
4. Install commands only for packages my project does not already have.
5. A short verification checklist: interaction, responsive layout, teardown, reduced motion.

If an exact translation is impossible in my stack, explain the smallest necessary compromise before the code rather than shipping it silently.
${referenceSection}`;
}
