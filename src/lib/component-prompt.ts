import type { ComponentMeta } from "@/types/component";

export type PromptSource = {
  file: string;
  code: string;
  lang: string;
};

export type ComponentPromptInput = {
  meta: ComponentMeta;
  componentFile: string;
  componentDir: string;
  sources: PromptSource[];
};

/**
 * Builds a portable coding-agent prompt from the same metadata and source that
 * power the component page. A hand-authored `*.prompt.md` can override this,
 * but every registry entry gets a useful prompt without another file to keep
 * in sync.
 */
export function buildComponentPrompt({
  meta,
  componentFile,
  componentDir,
  sources,
}: ComponentPromptInput): string {
  const props = meta.props?.length
    ? meta.props.map((prop) => {
        const fallback = prop.default === undefined ? "required" : `default: ${prop.default}`;
        const description = prop.description ? ` — ${prop.description}` : "";
        return `- \`${prop.name}\`: \`${prop.type}\` (${fallback})${description}`;
      }).join("\n")
    : "- No documented public props. Preserve the source API as written.";

  const dependencies = meta.dependencies.length
    ? meta.dependencies.map((dependency) => `\`${dependency}\``).join(", ")
    : "None";
  const notes = meta.notes?.length
    ? meta.notes.map((note) => `- ${note}`).join("\n")
    : "- Preserve the visual behaviour and performance characteristics visible in the reference source.";
  const accessibility = meta.a11y?.length
    ? meta.a11y.map((item) => `- ${item}`).join("\n")
    : "- Preserve semantic HTML, keyboard access, focus visibility, and reduced-motion behaviour where applicable.";
  const references = sources
    .filter((source) =>
      !source.file.endsWith(".meta.ts") &&
      !source.file.endsWith(".html") &&
      !source.file.endsWith(".prompt.md"),
    )
    .map((source) => `### ${source.file}\n\n\`\`\`${source.lang}\n${source.code}\n\`\`\``)
    .join("\n\n");

  return `# Implement ${meta.name} in my project

First inspect my existing project: framework, rendering model, styling conventions, design tokens, utilities, accessibility patterns, and dependency policy. Then integrate the component below so it feels native to that project. Do not replace the current stack or add a second styling system.

## Component

- Name: ${meta.name}
- Behaviour: ${meta.description}
- Category: ${meta.category}
- Original engine: ${meta.engine}
- Original dependencies: ${dependencies}
- Performance profile: ${meta.performance}
- Mobile behaviour: ${meta.mobile}
- Reduced-motion support required: ${meta.reducedMotion ? "yes" : "no"}
- Relevant concepts: ${meta.tags.join(", ")}
- Original location: \`src/components/${componentDir}/${componentFile}\`

## Public API

${props}

## Implementation requirements

- Reproduce the reference component's appearance, interaction, timing, responsive behaviour, and cleanup semantics.
- Adapt imports, file placement, class names, and tokens to my project instead of assuming the original aliases exist.
- Reuse existing project dependencies when appropriate. Do not add a heavier rendering engine than the original.
- Keep colours and spacing theme-driven when the project has tokens for them.
- Preserve server/client boundaries used by the target framework.
- Avoid placeholder code, pseudocode, mocked interaction, and unexplained omissions.
- If my project is plain HTML rather than a component framework, translate the behaviour into self-contained semantic HTML, CSS, and JavaScript with no build step. Replace framework lifecycle hooks with explicit setup and cleanup.
- If an exact translation is impossible in the target stack, explain the smallest necessary adaptation before providing code.

## Performance notes

${notes}

## Accessibility

${accessibility}

## Deliverables

1. Integration-ready production code in the target project's conventions.
2. Every required supporting style, hook, utility, shader, or asset.
3. A minimal usage example.
4. Install commands only for dependencies that are genuinely missing.
5. A short verification checklist covering interaction, responsive layout, cleanup, and reduced motion.

Do not merely describe the solution. Return complete code and clearly identify each destination file.

## Reference implementation

Use this as the behavioural source of truth. Adapt it; do not blindly preserve project-specific imports.

${references || "The registry did not expose a source file. Reconstruct the component from the specification and public API above."}
`;
}
