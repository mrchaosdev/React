import type { ComponentMeta, PropDoc } from "@/types/component";

function guessPropValue(prop: PropDoc): string {
  if (/=>/.test(prop.type)) return `${prop.name}={() => {}}`;
  if (/boolean/.test(prop.type)) return prop.name;
  if (/\[\]/.test(prop.type)) return `${prop.name}={[]}`;
  if (/\bnumber\b/.test(prop.type)) return `${prop.name}={0}`;
  if (/^"[^"]*"(\s*\|\s*"[^"]*")*$/.test(prop.type.trim())) {
    const first = prop.type.split("|")[0].trim().replace(/"/g, "");
    return `${prop.name}="${first}"`;
  }
  if (/\bstring\b/.test(prop.type)) return `${prop.name}="..."`;
  // ReactNode, callbacks, or anything else unguessable — a placeholder
  // string is a valid value for all of these (ReactNode includes string;
  // an unused callback prop is harmless), and unlike a bare comment inside
  // `{}`, it's never invalid JSX in attribute position.
  return `${prop.name}="..."`;
}

/**
 * Fallback when a component's meta has no `usage` override: bare `<Name />`
 * only compiles when every prop is optional or defaulted. `meta.props`
 * already tracks which ones have a `default` — anything without one is
 * required, so this fills those in with a type-guessed placeholder instead
 * of shipping a Usage tab that doesn't actually work.
 */
export function buildFallbackUsage(name: string, props: PropDoc[] = []): string {
  const required = props.filter((p) => p.default === undefined && p.name !== "children");
  const hasChildren = props.some((p) => p.name === "children" && p.default === undefined);

  const attrs = required.map(guessPropValue);
  const attrsBlock = attrs.length ? `\n      ${attrs.join("\n      ")}\n    ` : "";

  if (hasChildren) {
    return `  return (\n    <${name}${attrsBlock}>\n      Content\n    </${name}>\n  );`;
  }
  if (attrs.length) {
    return `  return (\n    <${name}${attrsBlock}/>\n  );`;
  }
  return `  return <${name} />;`;
}

/** PascalCase export name, e.g. "Chaos Sphere" → "ChaosSphere". */
export function componentNameOf(meta: ComponentMeta): string {
  return meta.name.replace(/\s+/g, "");
}

export type UsageInput = {
  meta: ComponentMeta;
  /** Folder under src/components, e.g. `3d/chaos-sphere`. */
  dir: string;
  /** Production file name, e.g. `ChaosSphere.tsx`. */
  file: string;
};

/**
 * The minimal file that renders the component. One source of truth for the
 * Usage tab, the copyable React package and the AI prompt, so all three stay
 * in agreement about how the component is actually called.
 */
export function buildUsageSource({ meta, dir, file }: UsageInput): string {
  const name = componentNameOf(meta);
  const importPath = `@/components/${dir}/${file.replace(".tsx", "")}`;
  const body = meta.usage ?? buildFallbackUsage(name, meta.props);
  return `import { ${name} } from "${importPath}";\n\nexport default function Demo() {\n${body}\n}`;
}
