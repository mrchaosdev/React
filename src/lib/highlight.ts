/**
 * Tiny dependency-free TSX/CSS highlighter.
 * Shiki would be nicer but costs ~1MB — a source viewer does not need that.
 */
/* Hues come from the active theme, pulled toward the text colour so every
   preset stays readable in both light and dark. */
const TOKEN_CLASS = {
  comment: "text-[var(--muted)] italic",
  string: "text-[color-mix(in_oklab,var(--secondary)_60%,var(--foreground))]",
  keyword: "text-[color-mix(in_oklab,var(--primary)_65%,var(--foreground))]",
  number: "text-[color-mix(in_oklab,var(--accent)_55%,var(--foreground))]",
  tag: "text-[color-mix(in_oklab,var(--secondary)_80%,var(--foreground))]",
  attr: "text-[color-mix(in_oklab,var(--accent)_70%,var(--foreground))]",
  fn: "text-[color-mix(in_oklab,var(--primary)_40%,var(--foreground))]",
} as const;

type Kind = keyof typeof TOKEN_CLASS;
type Rule = { re: RegExp; kind: Kind };

const KEYWORDS = [
  "import",
  "from",
  "export",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "type",
  "interface",
  "extends",
  "new",
  "await",
  "async",
  "class",
  "typeof",
  "as",
  "of",
  "in",
  "null",
  "undefined",
  "true",
  "false",
  "void",
  "this",
].join("|");

const TSX_RULES: Rule[] = [
  { re: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, kind: "comment" },
  {
    re: /`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
    kind: "string",
  },
  { re: new RegExp("\\b(?:" + KEYWORDS + ")\\b", "g"), kind: "keyword" },
  { re: /<\/?[A-Z][\w.]*/g, kind: "tag" },
  { re: /\b\d+(?:\.\d+)?\b/g, kind: "number" },
  { re: /\b[a-zA-Z_$][\w$]*(?=\()/g, kind: "fn" },
];

const CSS_RULES: Rule[] = [
  { re: /\/\*[\s\S]*?\*\//g, kind: "comment" },
  { re: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, kind: "string" },
  { re: /--[\w-]+/g, kind: "attr" },
  { re: /@[\w-]+/g, kind: "keyword" },
  { re: /\b\d+(?:\.\d+)?(?:px|rem|em|s|ms|%|vh|vw|deg)?\b/g, kind: "number" },
];

const HTML_RULES: Rule[] = [
  { re: /<!--[\s\S]*?-->/g, kind: "comment" },
  { re: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, kind: "string" },
  { re: /<\/?[a-z][\w-]*/gi, kind: "tag" },
  { re: /\b[a-z_:][\w:.-]*(?=\s*=)/gi, kind: "attr" },
  { re: /\b\d+(?:\.\d+)?\b/g, kind: "number" },
];

const MARKDOWN_RULES: Rule[] = [
  { re: /```[\s\S]*?```/g, kind: "string" },
  { re: /`[^`\n]+`/g, kind: "string" },
  { re: /^#{1,6}\s+.+$/gm, kind: "keyword" },
  { re: /^\s*(?:[-*+] |\d+\. ).+$/gm, kind: "attr" },
];

function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Returns HTML with token spans. Input is escaped, so it is safe to inject. */
export function highlight(code: string, lang = "tsx"): string {
  const rules = lang === "css"
    ? CSS_RULES
    : lang === "html"
      ? HTML_RULES
      : lang === "markdown"
        ? MARKDOWN_RULES
        : TSX_RULES;
  const matches: { start: number; end: number; kind: Kind }[] = [];

  for (const rule of rules) {
    rule.re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.re.exec(code))) {
      if (match[0].length === 0) {
        rule.re.lastIndex += 1;
        continue;
      }
      const start = match.index;
      const end = start + match[0].length;
      // earlier rules win, so comments and strings shadow what is inside them
      if (matches.some((m) => start < m.end && end > m.start)) continue;
      matches.push({ start, end, kind: rule.kind });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  let out = "";
  let cursor = 0;
  for (const match of matches) {
    if (match.start < cursor) continue;
    out += escapeHtml(code.slice(cursor, match.start));
    out += `<span class="${TOKEN_CLASS[match.kind]}">${escapeHtml(
      code.slice(match.start, match.end),
    )}</span>`;
    cursor = match.end;
  }
  out += escapeHtml(code.slice(cursor));
  return out;
}
