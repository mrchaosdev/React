/** Reads a CSS token at runtime — components stay theme-driven. */
export function readToken(name: string, fallback = ""): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

/** Canvas cannot read `var(--x)`, so turn a token reference into its value. */
export function resolveColor(color: string | undefined, token: string, fallback: string): string {
  if (!color) return readToken(token, fallback);
  const reference = /^var\(\s*(--[\w-]+)/.exec(color.trim());
  return reference ? readToken(reference[1], fallback) : color;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const int = Number.parseInt(full.slice(0, 6) || "000000", 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export function withAlpha(color: string, alpha: number): string {
  if (color.startsWith("#")) {
    const [r, g, b] = hexToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (color.startsWith("rgb(")) {
    return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
  }
  return `color-mix(in oklab, ${color} ${Math.round(alpha * 100)}%, transparent)`;
}

export function randomBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
