import { ArrowUpRight } from "lucide-react";
import { ScrollVelocity } from "@/components/scroll/scroll-velocity/ScrollVelocity";

export type CTAOversizedProps = {
  /** Keep it to one or two short words; it is set at viewport scale. */
  word?: string;
  description?: string;
  cta?: string;
  href?: string;
  ticker?: string[];
};

/** Closing block where the type is the whole layout. */
export function CTAOversized({
  word = "Copy it.",
  description = "Every block on this page is a folder you can paste into your own project.",
  cta = "Open the library",
  href = "#top",
  ticker = ["Backgrounds", "Text", "Effects", "Cursor", "Scroll", "Navigation", "Media"],
}: CTAOversizedProps) {
  return (
    <section className="@container w-full overflow-hidden border-t border-[var(--border)]">
      <div className="border-b border-[var(--border)] py-3 text-sm text-[var(--muted)]">
        <ScrollVelocity baseSpeed={30} gap={40}>
          {ticker.map((item) => (
            <span key={item} className="flex items-center gap-10 whitespace-nowrap">
              {item}
              <span aria-hidden className="size-1.5 rounded-full bg-[var(--primary)]" />
            </span>
          ))}
        </ScrollVelocity>
      </div>

      <a
        href={href}
        className="group block px-5 pt-10 pb-12 transition-colors duration-200 hover:bg-[var(--surface)] focus-visible:-outline-offset-4 sm:px-8"
      >
        <h2 className="font-display text-[23cqw] leading-[0.82] font-extrabold tracking-[-0.05em] break-words">
          {word}
        </h2>
        <span className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <span className="max-w-sm leading-relaxed text-[var(--muted)]">{description}</span>
          <span className="flex items-center gap-2 text-xl font-medium underline decoration-[var(--primary)] decoration-2 underline-offset-8">
            {cta}
            <ArrowUpRight
              aria-hidden
              className="size-6 transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </span>
        </span>
      </a>
    </section>
  );
}

export default CTAOversized;
