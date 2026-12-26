/**
 * Makes library code work in a project that is not this one.
 *
 * Components read colours from tokens such as `--muted` and play keyframes such as `chaos-shimmer`.
 * Those live in this site's stylesheets, so a copied component would arrive without them. They also
 * share names with shadcn/ui tokens that mean something else. So everything that leaves the site gets
 * a `--chaos-` prefix and carries just the tokens, keyframes and utilities it uses.
 *
 * No imports on purpose: the browser, the Vite plugin and the audit all load this file.
 */

export type CssTree = { [key: string]: string | CssTree };
export type StyleSheets = { tokens: string; animations: string; utilities: string };

const PREFIX = "chaos-";

/** Enough of a CSS parser for our own token, keyframe and utility files. */
export function parseCss(source: string): CssTree {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const tree: CssTree = {};
  let at = 0;
  while (at < css.length) {
    const open = css.indexOf("{", at);
    const end = css.indexOf(";", at);
    if (end >= 0 && (open < 0 || end < open)) {
      const line = css.slice(at, end).trim();
      const colon = line.indexOf(":");
      if (colon > 0) tree[line.slice(0, colon).trim()] = line.slice(colon + 1).trim().replace(/\s+/g, " ");
      at = end + 1;
      continue;
    }
    if (open < 0) break;
    let depth = 1;
    let close = open + 1;
    for (; close < css.length && depth; close += 1) {
      if (css[close] === "{") depth += 1;
      else if (css[close] === "}") depth -= 1;
    }
    tree[css.slice(at, open).trim().replace(/\s+/g, " ")] = parseCss(css.slice(open + 1, close - 1));
    at = close;
  }
  return tree;
}

export function printCss(tree: CssTree, indent = ""): string {
  return Object.entries(tree)
    .map(([key, value]) =>
      typeof value === "string"
        ? `${indent}${key}: ${value};`
        : `${indent}${key} {\n${printCss(value, `${indent}  `)}\n${indent}}`,
    )
    .join(indent ? "\n" : "\n\n");
}

const mentions = (code: string, name: string) =>
  new RegExp(`(?<![\\w-])${name.replace(/[-]/g, "\\-")}(?![\\w-])`).test(code);

export type Portable = {
  /** Same files, token names prefixed. */
  codes: string[];
  /** Only the rules these files need. Empty when they need none. */
  css: CssTree;
};

export function makePortable(codes: string[], sheets: StyleSheets): Portable {
  const tokens = parseCss(sheets.tokens);
  const dark = tokens[":root"] as Record<string, string>;
  const light = tokens["html.light"] as Record<string, string>;
  const names = Object.keys(dark);
  const all = codes.join("\n");

  const rules: CssTree = {};
  let used = all;
  const shared = { ...parseCss(sheets.animations), ...parseCss(sheets.utilities) };
  // twice, because a keyframe can use an @property that is declared earlier in the file
  for (let pass = 0; pass < 2; pass += 1) {
    for (const [prelude, body] of Object.entries(shared)) {
      const name = prelude.replace(/^@(keyframes|property|utility)\s+/, "");
      if (rules[prelude] || typeof body === "string" || !mentions(used, name)) continue;
      rules[prelude] = body;
      used += `\n${printCss({ [prelude]: body })}`;
    }
  }

  const needed = new Set<string>();
  const need = (name: string) => {
    if (needed.has(name)) return;
    needed.add(name);
    for (const value of [dark[name], light[name] ?? ""]) names.filter((other) => mentions(value, other)).forEach(need);
  };
  names.filter((name) => mentions(used, name)).forEach(need);

  const rename = new RegExp(`(?<![\\w-])--(${names.map((name) => name.slice(2)).sort((a, b) => b.length - a.length).join("|")})(?![\\w-])`, "g");
  const prefix = (text: string) => text.replace(rename, `--${PREFIX}$1`);

  const css: CssTree = {};
  if (needed.size) {
    const order = names.filter((name) => needed.has(name));
    // Tailwind and shadcn both treat `.dark` as the switch, so light is the base here
    css[":root"] = Object.fromEntries(order.map((name) => [name, light[name] ?? dark[name]]));
    const changed = order.filter((name) => name in light);
    if (changed.length) css[".dark"] = Object.fromEntries(changed.map((name) => [name, dark[name]]));
  }
  Object.assign(css, rules);

  return { codes: codes.map(prefix), css: JSON.parse(prefix(JSON.stringify(css))) as CssTree };
}
