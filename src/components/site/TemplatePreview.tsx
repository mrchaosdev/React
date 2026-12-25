import { cn } from "@/lib/cn";
import type { TemplateEntry } from "@/types/registry";

export type TemplatePreviewProps = {
  template: TemplateEntry;
  className?: string;
};

/**
 * Screenshot of the template, 1440 px wide and two and a half screens tall.
 * Inside a `.group` link it scrolls down on hover and keyboard focus.
 * Retake the shots in public/images/templates after changing a template.
 */
export function TemplatePreview({ template, className }: TemplatePreviewProps) {
  return (
    <div aria-hidden className={cn("relative overflow-hidden bg-[var(--surface)]", className)}>
      <img
        src={`${import.meta.env.BASE_URL}images/templates/${template.id}.webp`}
        alt=""
        width={1440}
        height={2250}
        loading="lazy"
        decoding="async"
        className="size-full object-cover object-top transition-[object-position] duration-[2200ms] ease-[var(--ease-in-out)] group-hover:object-bottom group-focus-visible:object-bottom motion-reduce:transition-none motion-reduce:group-hover:object-top motion-reduce:group-focus-visible:object-top"
      />
    </div>
  );
}
