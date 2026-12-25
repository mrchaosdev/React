import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export type CTASectionProps = {
  title?: string;
  highlight?: string;
  description?: string;
  cta?: string;
  onCta?: () => void;
};

export function CTASection({
  title = "Stop rebuilding the same",
  highlight = "hero section",
  description = "Copy the component, keep the props, change the colours. That is the whole workflow.",
  cta = "Start building",
  onCta,
}: CTASectionProps) {
  return (
    <section className="w-full bg-[var(--primary)] py-10 text-[var(--on-primary)] md:py-16">
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
        <h2 className="font-display text-4xl leading-[0.98] font-extrabold tracking-tight text-balance break-words sm:text-6xl lg:text-7xl">
          {title} {highlight}
        </h2>
        <div className="flex flex-col items-start gap-6 lg:items-end lg:text-right">
          <p className="max-w-md leading-relaxed">{description}</p>
          <Button
            size="lg"
            variant="secondary"
            className="bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--surface-2)]"
            onClick={onCta}
          >
            {cta}
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </Container>
    </section>
  );
}

export default CTASection;
