import type { CSSProperties, ReactNode } from "react";
import { TemplateChrome } from "@/components/site/TemplateChrome";
import { cn } from "@/lib/cn";

export type TemplatePageProps = {
  /** Shown in the floating exit pill. */
  name: string;
  /** Google Fonts `family=` values, loaded only while the template is open. */
  fonts: string[];
  /** Token overrides. Scoped to this page, so library components follow them. */
  theme: Record<`--${string}`, string>;
  scheme?: "light" | "dark";
  className?: string;
  children: ReactNode;
};

/**
 * The only thing templates share: fonts, colour tokens and the way out.
 * Layout, header and footer belong to each template.
 */
export function TemplatePage({ name, fonts, theme, scheme = "light", className, children }: TemplatePageProps) {
  const href = `https://fonts.googleapis.com/css2?${fonts.map((font) => `family=${font}`).join("&")}&display=swap`;

  return (
    <div
      className={cn("min-h-screen bg-[var(--background)] text-[var(--foreground)]", className)}
      style={{ colorScheme: scheme, ...theme } as CSSProperties}
    >
      <link rel="stylesheet" href={href} precedence="default" />
      {children}
      <TemplateChrome name={name} />
    </div>
  );
}
